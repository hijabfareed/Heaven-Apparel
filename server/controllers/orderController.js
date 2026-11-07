// ---------------------------------------------------------------------------
// orderController.js
//   POST /api/orders          place an order from the user's server cart
//                             paymentMethod: COD (default) | STRIPE | EASYPAISA
//                             STRIPE returns paymentUrl: send the customer there
//   GET  /api/orders/mine     the logged-in user's orders, newest first
//   GET  /api/orders/:id      one order (owner or admin only)
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, TAX_RATE } from '../utils/constants.js';
import { sendOrderStatusEmail } from '../utils/orderEmail.js';
import { isStripeEnabled } from '../services/payments/stripeService.js';
import { isEasypaisaEnabled } from '../services/payments/easypaisaService.js';
import { reserveStock, markFailed, settleOpenOnlineOrders, startStripeCheckout } from '../services/payments/paymentService.js';

const CHECKOUT_LOCK_MS = 30 * 1000; // a second order request within this window is refused

// HA-YYMMDD-#### (random suffix is enough here; the unique index is the safety net)
const makeOrderNumber = () => {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `HA-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
};

// Locks the cart while an order is created: a double click or two tabs cannot place two orders
const lockCart = async (cartId) => {
  const now = new Date();
  const res = await Cart.updateOne(
    { _id: cartId, $or: [{ checkoutLockUntil: null }, { checkoutLockUntil: { $lt: now } }, { checkoutLockUntil: { $exists: false } }] },
    { $set: { checkoutLockUntil: new Date(now.getTime() + CHECKOUT_LOCK_MS) } }
  );
  if (res.modifiedCount !== 1) throw new ApiError(409, 'Your order is already being placed. Please wait a moment.');
};

const unlockCart = (cartId) => Cart.updateOne({ _id: cartId }, { $set: { checkoutLockUntil: null } });

const PAYMENT_LABEL = { COD: 'Cash on Delivery', STRIPE: 'Card (Stripe)', EASYPAISA: 'Easypaisa' };

export const createOrder = asyncHandler(async (req, res) => {
  const paymentMethod = req.body.paymentMethod || 'COD';
  if (paymentMethod === 'STRIPE' && !isStripeEnabled()) {
    throw new ApiError(400, 'Card payments are not available right now. Please choose Cash on Delivery.');
  }
  if (paymentMethod === 'EASYPAISA' && !isEasypaisaEnabled()) {
    throw new ApiError(400, 'Easypaisa payments are not available yet. Please choose another payment method.');
  }

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  const lines = (cart?.items || []).filter((i) => i.product); // ignore deleted products
  if (!lines.length) throw new ApiError(400, 'Your cart is empty');

  // Re-check stock and build the snapshot from CURRENT database prices
  const items = lines.map((line) => {
    const p = line.product;
    if (p.isInquiryOnly) throw new ApiError(400, `${p.name} is sold by WhatsApp inquiry only`);
    if (line.quantity > p.stock) {
      throw new ApiError(400, p.stock ? `Only ${p.stock} of ${p.name} left` : `${p.name} is out of stock`);
    }
    return {
      product: p._id,
      name: p.name,
      slug: p.slug,
      fabric: p.fabric,
      image: p.images[0],
      price: p.price,
      size: line.size,
      color: line.color,
      quantity: line.quantity,
    };
  });

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const taxAmount = Math.round(subtotal * TAX_RATE);
  const total = subtotal + shippingFee + taxAmount;
  const { fullName, phone, email, city, address, postalCode } = req.body.shippingAddress;

  await lockCart(cart._id);
  try {
    // A new online order closes any earlier unpaid online order first (never two open payments)
    if (paymentMethod === 'STRIPE') await settleOpenOnlineOrders(req.user._id);

    await reserveStock(items); // takes the stock; refuses if any line is short

    // Retry a few times in the rare case two orders draw the same number
    let order;
    for (let attempt = 0; attempt < 5 && !order; attempt += 1) {
      try {
        // eslint-disable-next-line no-await-in-loop
        order = await Order.create({
          orderNumber: makeOrderNumber(),
          user: req.user._id,
          items,
          shippingAddress: { fullName, phone, email, city, address, postalCode },
          paymentMethod,
          payment: { status: 'Pending', stockReserved: true, amountPKR: total },
          notes: req.body.notes || '',
          subtotal,
          shippingFee,
          taxAmount,
          total,
          status: 'Pending',
          statusHistory: [{ status: 'Pending' }],
        });
      } catch (err) {
        if (err.code !== 11000) {
          await Promise.all(items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } })));
          throw err;
        }
      }
    }
    if (!order) {
      await Promise.all(items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } })));
      throw new ApiError(500, 'Could not create the order, please try again');
    }

    if (paymentMethod === 'COD') {
      // Cash orders are final: empty the cart now (online orders empty it once paid)
      await Cart.updateOne({ _id: cart._id }, { $set: { items: [] } });
      // Confirmation email. A mail failure must not fail an order that is already saved.
      try {
        await order.populate('user', 'name email');
        await sendOrderStatusEmail(order);
      } catch (err) {
        console.error(`Order ${order.orderNumber} confirmation email failed:`, err.message);
      }
      return sendSuccess(res, { order, paymentUrl: null }, 'Order placed', 201);
    }

    // Online payment: create the gateway session on the server. The amount comes from the order snapshot only.
    let paymentUrl;
    try {
      paymentUrl = await startStripeCheckout(order._id);
    } catch (err) {
      await markFailed(order._id, 'Could not start the card payment');
      console.error(`Order ${order.orderNumber}: could not start Stripe checkout: ${err.message}`);
      throw new ApiError(502, 'We could not start the card payment. Your order is saved; you can retry the payment from My Orders.', {
        orderId: order._id,
      });
    }
    const fresh = await Order.findById(order._id);
    return sendSuccess(res, { order: fresh, paymentUrl, paymentLabel: PAYMENT_LABEL[paymentMethod] }, 'Redirecting to secure payment', 201);
  } finally {
    await unlockCart(cart._id);
  }
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  sendSuccess(res, { orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Order not found');
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  // A customer may only read their own order
  const isOwner = String(order.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') throw new ApiError(404, 'Order not found');

  sendSuccess(res, { order });
});
