// ---------------------------------------------------------------------------
// adminController.js
//   GET /api/admin/stats -> dashboard numbers: orders, revenue, products,
//                           customers and the 5 most recent orders.
//   GET /api/admin/orders            -> all orders: search, status filter, pagination
//   GET /api/admin/orders/:id        -> one order with its customer
//   PUT /api/admin/orders/:id/status -> move an order to Processing / Shipped / Delivered
//   GET    /api/admin/admins         -> list admin accounts            (super admin only)
//   POST   /api/admin/admins         -> create a new admin account     (super admin only)
//   POST   /api/admin/admins/:id/reset-password -> set a temporary password for an admin (super admin only)
//   DELETE /api/admin/admins/:id     -> remove someone's admin access  (super admin only)
// (Products are managed in productController, categories in categoryController.)
// ---------------------------------------------------------------------------
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import { ORDER_STATUSES, ORDER_STATUS_ALL, PAYMENT_METHODS, PAYMENT_STATUSES } from '../utils/constants.js';
import { refundPaymentIntent, expireSession } from '../services/payments/stripeService.js';
import { markCancelled, markRefunded } from '../services/payments/paymentService.js';
import { sendOrderStatusEmail } from '../utils/orderEmail.js';
import mongoose from 'mongoose';

// Escape user text before using it inside a RegExp (prevents regex injection)
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getStats = asyncHandler(async (req, res) => {
  const [totalOrders, totalProducts, totalUsers, revenueAgg, recentOrders, byStatus] = await Promise.all([
    Order.countDocuments(),
    Product.countDocuments(),
    User.countDocuments({ role: 'user' }),
    // Aggregation: sum the total of every order that was not cancelled
    Order.aggregate([{ $group: { _id: null, revenue: { $sum: '$total' } } }]),
    Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email'),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  sendSuccess(res, {
    totalOrders,
    totalRevenue: revenueAgg[0]?.revenue || 0,
    totalProducts,
    totalUsers,
    ordersByStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
    recentOrders,
  });
});

// GET /api/admin/orders?status=Pending&q=HA-2610&page=1&limit=10
export const getAdminOrders = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

  const filter = {};
  if (ORDER_STATUS_ALL.includes(req.query.status)) filter.status = req.query.status;
  // Payment filters: payment status (Paid, Pending, Failed ...) and gateway (COD, STRIPE, EASYPAISA)
  if (PAYMENT_STATUSES.includes(req.query.paymentStatus)) filter['payment.status'] = req.query.paymentStatus;
  if (PAYMENT_METHODS.includes(req.query.gateway)) filter.paymentMethod = req.query.gateway;

  // Search: order number, customer name or phone (case-insensitive "contains")
  const q = String(req.query.q || '').trim().slice(0, 60);
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ orderNumber: rx }, { 'shippingAddress.fullName': rx }, { 'shippingAddress.phone': rx }];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  // Totals per gateway and payment status (all orders), for the Payments overview
  const breakdown = await Order.aggregate([
    { $group: { _id: { gateway: '$paymentMethod', paymentStatus: '$payment.status' }, count: { $sum: 1 }, amount: { $sum: '$total' } } },
  ]);
  const payments = breakdown.map((b) => ({ gateway: b._id.gateway, paymentStatus: b._id.paymentStatus, count: b.count, amount: b.amount }));

  sendSuccess(res, { orders, payments, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

// GET /api/admin/orders/:id
export const getAdminOrder = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Order not found');
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) throw new ApiError(404, 'Order not found');
  sendSuccess(res, { order });
});

// PUT /api/admin/orders/:id/status   body: { status }
// statusHistory records WHEN each step was reached (the customer timeline reads it).
// Moving an order BACK (to fix a mistake) removes the later steps from the history;
// jumping AHEAD fills in the steps skipped on the way.
export const updateOrderStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Order not found');
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  const { status } = req.body;
  if (order.status === 'Cancelled') throw new ApiError(400, 'A cancelled order cannot be changed');
  if (status === 'Cancelled') {
    // Cancelling a paid order must go through a refund first, so the money is never left behind
    if (order.payment.status === 'Paid') throw new ApiError(400, 'This order is paid. Refund the payment first, then cancel it.');
    if (order.payment.stripeSessionId && ['Pending', 'Processing'].includes(order.payment.status)) {
      try { await expireSession(order.payment.stripeSessionId); } catch { /* already closed */ }
    }
    order.status = 'Cancelled';
    order.statusHistory.push({ status: 'Cancelled', at: new Date() });
    await order.save();
    await markCancelled(order._id, 'Order cancelled by admin'); // gives the stock back and marks the payment Cancelled
    const cancelled = await Order.findById(order._id).populate('user', 'name email');
    return sendSuccess(res, { order: cancelled }, 'Order cancelled');
  }
  let movedForward = false;
  if (status !== order.status) {
    const newIndex = ORDER_STATUSES.indexOf(status);
    movedForward = newIndex > ORDER_STATUSES.indexOf(order.status);
    // filter: keep only history steps up to the new status
    order.statusHistory = order.statusHistory.filter((h) => ORDER_STATUSES.indexOf(h.status) <= newIndex);
    // Jumping ahead (e.g. Pending -> Shipped) also records the steps passed on the way,
    // so the customer timeline never shows a completed step without a date.
    const now = new Date();
    ORDER_STATUSES.slice(0, newIndex + 1).forEach((step) => {
      if (!order.statusHistory.some((h) => h.status === step)) order.statusHistory.push({ status: step, at: now });
    });
    order.statusHistory.sort((a, b) => ORDER_STATUSES.indexOf(a.status) - ORDER_STATUSES.indexOf(b.status));
    order.status = status;
    await order.save();
  }

  await order.populate('user', 'name email');

  // Tell the customer about each forward step. A mail failure must not undo the status change.
  if (movedForward) {
    try {
      await sendOrderStatusEmail(order);
    } catch (err) {
      console.error(`Order ${order.orderNumber} status email failed:`, err.message);
    }
  }
  sendSuccess(res, { order }, `Order moved to ${status}`);
});

// ---------------------------------------------------------------------------
// ADMIN ACCOUNTS (super admin only). The route file adds `superAdminOnly`.
// ---------------------------------------------------------------------------

// GET /api/admin/admins: everyone with role "admin", super admins first
export const listAdmins = asyncHandler(async (req, res) => {
  const admins = await User.find({ role: 'admin' });
  // Sorted here (not in MongoDB) because older admin documents have no isSuperAdmin field at all
  // sort: super admins first, then the oldest account first
  admins.sort((a, b) => Number(b.isSuperAdmin) - Number(a.isSuperAdmin) || a.createdAt - b.createdAt);
  sendSuccess(res, { admins });
});

// POST /api/admin/admins   body: { name, email, password }
// Creates a brand-new account that is an admin from the start (never a super admin).
export const createAdmin = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.findOne({ email })) {
    throw new ApiError(409, 'An account with this email already exists. Use a different email for the new admin.');
  }
  const admin = await User.create({ name, email, password, role: 'admin', isSuperAdmin: false });
  sendSuccess(res, { admin }, 'Admin account created', 201);
});

// DELETE /api/admin/admins/:id: takes admin rights away (the account stays as a normal customer)
export const removeAdmin = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Admin not found');
  const target = await User.findOne({ _id: req.params.id, role: 'admin' });
  if (!target) throw new ApiError(404, 'Admin not found');
  if (String(target._id) === String(req.user._id)) throw new ApiError(400, 'You cannot remove your own admin access');
  if (target.isSuperAdmin) throw new ApiError(400, 'A super admin cannot be removed');

  target.role = 'user';
  await target.save();
  sendSuccess(res, { user: target }, 'Admin access removed');
});

// POST /api/admin/admins/:id/reset-password   body: { password }
// For an admin who is locked out. Sets the password you choose (share it privately); the model
// then signs that admin out everywhere. Your own password is changed from "My account" instead.
export const resetAdminPassword = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Admin not found');
  const target = await User.findOne({ _id: req.params.id, role: 'admin' });
  if (!target) throw new ApiError(404, 'Admin not found');
  if (String(target._id) === String(req.user._id)) {
    throw new ApiError(400, 'Use "My account" to change your own password');
  }
  target.password = req.body.password;
  await target.save();
  sendSuccess(res, null, `Password reset for ${target.name}`);
});

// ---------------------------------------------------------------------------
// CUSTOMERS
// GET /api/admin/customers  -> shopper accounts with how many orders they placed
// and what they have spent (sum of all their orders).
// ---------------------------------------------------------------------------
// DELETE /api/admin/customers/:id
// Removes a shopper account with its cart and wishlist. A customer who has placed orders
// cannot be deleted, so the order history stays intact (order records need the account).
export const deleteCustomer = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Customer not found');
  const target = await User.findOne({ _id: req.params.id, role: 'user' });
  if (!target) throw new ApiError(404, 'Customer not found');

  const hasOrders = await Order.exists({ user: target._id });
  if (hasOrders) throw new ApiError(400, 'This customer has orders, so the account cannot be deleted. Order history is kept.');

  await Promise.all([
    Cart.deleteOne({ user: target._id }),
    Wishlist.deleteOne({ user: target._id }),
    User.deleteOne({ _id: target._id }),
  ]);
  sendSuccess(res, null, 'Customer account deleted');
});

export const getCustomers = asyncHandler(async (req, res) => {
  const customers = await User.find({ role: 'user' }).select('name email createdAt googleId').sort({ createdAt: -1 }).limit(500).lean();
  const stats = await Order.aggregate([
    { $match: { user: { $in: customers.map((c) => c._id) } } },
    { $group: { _id: '$user', orderCount: { $sum: 1 }, totalSpent: { $sum: '$total' }, lastOrderAt: { $max: '$createdAt' } } },
  ]);
  const byUser = new Map(stats.map((s) => [String(s._id), s]));

  const rows = customers.map((c) => {
    const s = byUser.get(String(c._id));
    return {
      _id: c._id,
      name: c.name,
      email: c.email,
      // how the account was created: Google sign-in or email and password
      signInMethod: c.googleId ? 'google' : 'password',
      joinedAt: c.createdAt,
      orderCount: s?.orderCount || 0,
      totalSpent: s?.totalSpent || 0,
      lastOrderAt: s?.lastOrderAt || null,
    };
  });
  sendSuccess(res, { customers: rows });
});

// POST /api/admin/orders/:id/refund
// Refunds a PAID card payment in full through Stripe. The payment status becomes Refunded
// only after Stripe accepts the refund. Stock is not put back (the goods may already be out).
export const refundOrder = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Order not found');
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.paymentMethod !== 'STRIPE') throw new ApiError(400, 'Only card payments can be refunded here. Refund other methods manually.');
  if (order.payment.status !== 'Paid') throw new ApiError(400, 'Only a paid order can be refunded');
  if (!order.payment.stripePaymentIntentId) throw new ApiError(400, 'No Stripe payment reference is stored for this order');

  const refund = await refundPaymentIntent(order.payment.stripePaymentIntentId, String(order._id));
  await markRefunded(order._id, refund.id);
  const updated = await Order.findById(order._id).populate('user', 'name email');
  sendSuccess(res, { order: updated, refund: { id: refund.id, status: refund.status } }, 'Refund issued');
});
