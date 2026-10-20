// ---------------------------------------------------------------------------
// adminController.js
//   GET /api/admin/stats -> dashboard numbers: orders, revenue, products,
//                           customers and the 5 most recent orders.
//   GET /api/admin/orders            -> all orders: search, status filter, pagination
//   GET /api/admin/orders/:id        -> one order with its customer
//   PUT /api/admin/orders/:id/status -> move an order to Processing / Shipped / Delivered
// (Admin product management is in productController; categories arrive on Day 20.)
// ---------------------------------------------------------------------------
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import { ORDER_STATUSES } from '../utils/constants.js';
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
  if (ORDER_STATUSES.includes(req.query.status)) filter.status = req.query.status;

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

  sendSuccess(res, { orders, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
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
  if (status !== order.status) {
    const newIndex = ORDER_STATUSES.indexOf(status);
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
  sendSuccess(res, { order }, `Order moved to ${status}`);
});
