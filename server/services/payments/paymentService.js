// ---------------------------------------------------------------------------
// paymentService.js
// The ONLY place that changes payment.status and product stock for online
// payments. Controllers, webhooks and the Easypaisa callback all call these
// functions, so the rules live in one place:
//
//   * Pending/Processing -> Paid happens only after the gateway confirms it
//     (Stripe: retrieved session or signed webhook; Easypaisa: status inquiry).
//   * Every transition is an atomic conditional update ("only if the status is
//     still X"), so two identical webhooks or a webhook plus a browser verify
//     cannot both process the same payment.
//   * Stock is taken when an order is placed and given back exactly once when
//     the payment ends unpaid (payment.stockReserved guards it).
// ---------------------------------------------------------------------------
import Order from '../../models/Order.js';
import Product from '../../models/Product.js';
import Cart from '../../models/Cart.js';
import { ApiError } from '../../utils/apiResponse.js';
import { sendOrderStatusEmail } from '../../utils/orderEmail.js';
import { createCheckoutSession, expireSession, retrieveSession } from './stripeService.js';

const UNPAID_OPEN = ['Pending', 'Processing'];

// ---- Stock ----------------------------------------------------------------

// Takes the ordered quantities from stock. Each product is updated only if enough is left
// (conditional update). If one product fails, the ones already taken are given back.
export const reserveStock = async (items) => {
  const taken = [];
  for (const item of items) {
    // eslint-disable-next-line no-await-in-loop
    const res = await Product.updateOne({ _id: item.product, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity } });
    if (res.modifiedCount !== 1) {
      await giveBack(taken);
      // eslint-disable-next-line no-await-in-loop
      const p = await Product.findById(item.product).select('name stock');
      if (!p) throw new ApiError(400, 'A product in your order is no longer available');
      throw new ApiError(400, p.stock ? `Only ${p.stock} of ${p.name} left` : `${p.name} is out of stock`);
    }
    taken.push(item);
  }
};

const giveBack = (items) =>
  Promise.all(items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } })));

// Gives stock back once, when a payment ends unpaid (failed, cancelled or expired)
export const releaseStock = async (orderId) => {
  const claimed = await Order.findOneAndUpdate(
    { _id: orderId, 'payment.stockReserved': true },
    { $set: { 'payment.stockReserved': false } },
    { returnDocument: 'before' }
  );
  if (claimed) await giveBack(claimed.items);
};

// Takes stock again when a customer retries a payment (it was given back earlier)
export const ensureStockReserved = async (orderId) => {
  const claimed = await Order.findOneAndUpdate(
    { _id: orderId, 'payment.stockReserved': false },
    { $set: { 'payment.stockReserved': true } },
    { returnDocument: 'before' }
  );
  if (!claimed) return;
  try {
    await reserveStock(claimed.items);
  } catch (err) {
    await Order.updateOne({ _id: orderId }, { $set: { 'payment.stockReserved': false } });
    throw err;
  }
};

// ---- Payment state transitions (each one is atomic) ----------------------

const transition = (orderId, fromStatuses, set) =>
  Order.findOneAndUpdate({ _id: orderId, 'payment.status': { $in: fromStatuses } }, { $set: set }, { returnDocument: 'after' });

// Removes the purchased lines from the customer's cart (other lines stay)
const clearPurchasedFromCart = async (order) => {
  const cart = await Cart.findOne({ user: order.user });
  if (!cart) return;
  const bought = (line) => order.items.some((i) => String(i.product) === String(line.product) && i.size === line.size && i.color === line.color);
  const remaining = cart.items.filter((line) => !bought(line));
  if (remaining.length !== cart.items.length) await Cart.updateOne({ _id: cart._id }, { $set: { items: remaining } });
};

// Marks an order paid after server-side verification. Safe to call more than once.
export const markPaid = async (orderId, { transactionId = '', paymentIntentId = '', chargedAmount = 0, chargedCurrency = '' } = {}) => {
  const set = {
    'payment.status': 'Paid',
    'payment.paidAt': new Date(),
    'payment.transactionId': transactionId,
    'payment.failureReason': '',
    'payment.chargedAmount': chargedAmount,
    'payment.chargedCurrency': chargedCurrency,
  };
  if (paymentIntentId) set['payment.stripePaymentIntentId'] = paymentIntentId;

  const order = await transition(orderId, ['Pending', 'Processing', 'Failed', 'Cancelled'], set);
  if (!order) return { order: await Order.findById(orderId), changed: false }; // already Paid/Refunded: nothing to do

  if (order.status === 'Cancelled') {
    // Money arrived for an order that was cancelled: keep it recorded and flag it for a refund
    await Order.updateOne({ _id: orderId }, { $set: { 'payment.failureReason': 'Paid for a cancelled order: refund required' } });
  } else {
    try {
      await ensureStockReserved(orderId);
    } catch (err) {
      console.error(`Order ${order.orderNumber} is paid but its stock is no longer available: ${err.message}`);
      await Order.updateOne({ _id: orderId }, { $set: { 'payment.failureReason': 'Paid, but stock ran out: review this order' } });
    }
  }
  await clearPurchasedFromCart(order);

  const fresh = await Order.findById(orderId).populate('user', 'name email');
  try {
    await sendOrderStatusEmail(fresh); // "order confirmed" email, now that payment is verified
  } catch (err) {
    console.error(`Order ${order.orderNumber} confirmation email failed:`, err.message);
  }
  return { order: fresh, changed: true };
};

export const markFailed = async (orderId, reason) => {
  const order = await transition(orderId, UNPAID_OPEN, { 'payment.status': 'Failed', 'payment.failureReason': String(reason).slice(0, 200) });
  if (order) await releaseStock(orderId);
  return Order.findById(orderId);
};

export const markCancelled = async (orderId, reason) => {
  const order = await transition(orderId, [...UNPAID_OPEN, 'Failed'], { 'payment.status': 'Cancelled', 'payment.failureReason': String(reason).slice(0, 200) });
  if (order) await releaseStock(orderId);
  return Order.findById(orderId);
};

export const markProcessing = (orderId) =>
  transition(orderId, ['Pending'], { 'payment.status': 'Processing' });

export const markRefunded = async (orderId, refundId) =>
  transition(orderId, ['Paid'], { 'payment.status': 'Refunded', 'payment.refundedAt': new Date(), 'payment.refundId': refundId || '' });

// ---- Stripe: start, sync and settle ---------------------------------------

// Creates a new Checkout Session for an order (also used for retries). Stores the session id.
export const startStripeCheckout = async (orderId) => {
  const order = await Order.findById(orderId).populate('user', 'email');
  if (!order) throw new ApiError(404, 'Order not found');
  const attempt = (order.payment.attempt || 0) + 1;
  const { session, amount, currency } = await createCheckoutSession(order, attempt);

  // Only one attempt number can be claimed, so two concurrent retries cannot both store a session
  const saved = await Order.updateOne(
    { _id: orderId, 'payment.attempt': order.payment.attempt },
    {
      $set: {
        'payment.attempt': attempt,
        'payment.stripeSessionId': session.id,
        'payment.chargedAmount': amount,
        'payment.chargedCurrency': currency,
        'payment.status': 'Pending',
        'payment.failureReason': '',
      },
    }
  );
  if (saved.modifiedCount !== 1) {
    try { await expireSession(session.id); } catch { /* best effort */ }
    throw new ApiError(409, 'Payment is already being prepared. Please wait a moment and refresh.');
  }
  return session.url;
};

// Compares a Stripe session with the order and applies the result. This is the single
// decision point for card payments; webhooks and the browser verify call it too.
export const applyStripeSession = async (order, session) => {
  const intentId = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id || '';

  if (session.payment_status === 'paid') {
    // The amount and currency must match what we created, otherwise do NOT mark it paid
    const matches = session.amount_total === order.payment.chargedAmount && session.currency === order.payment.chargedCurrency;
    if (!matches) {
      console.error(`Order ${order.orderNumber}: Stripe amount mismatch (${session.amount_total} ${session.currency}). Not marked paid.`);
      await Order.updateOne({ _id: order._id }, { $set: { 'payment.failureReason': 'Amount mismatch with Stripe: review before shipping' } });
      return Order.findById(order._id);
    }
    const { order: paid } = await markPaid(order._id, {
      transactionId: intentId,
      paymentIntentId: intentId,
      chargedAmount: session.amount_total,
      chargedCurrency: session.currency,
    });
    return paid;
  }
  if (session.status === 'expired') {
    return markCancelled(order._id, 'Checkout session expired');
  }
  if (session.status === 'complete') {
    // Paid later by a delayed method (e.g. bank debit). Wait for async_payment_succeeded / _failed.
    await markProcessing(order._id);
  }
  return Order.findById(order._id);
};

// Fetches the session from Stripe and applies it (used by the success page and the settle step)
export const syncStripeOrder = async (order) => {
  if (!order.payment.stripeSessionId) return order;
  const session = await retrieveSession(order.payment.stripeSessionId);
  return applyStripeSession(order, session);
};

// Before a customer places a NEW online order, close any earlier unpaid online order
// so two open payments can never both be paid for the same cart.
export const settleOpenOnlineOrders = async (userId) => {
  const open = await Order.find({
    user: userId,
    paymentMethod: 'STRIPE',
    'payment.status': { $in: UNPAID_OPEN },
    'payment.stripeSessionId': { $ne: '' },
  });
  for (const earlier of open) {
    try {
      await expireSession(earlier.payment.stripeSessionId);
    } catch {
      // Stripe refuses when the session is already paid or closed: the sync below decides
    }
    // eslint-disable-next-line no-await-in-loop
    const fresh = await syncStripeOrder(await Order.findById(earlier._id));
    const state = fresh?.payment?.status;
    if (state === 'Paid' || state === 'Processing') {
      throw new ApiError(409, `Payment for order ${fresh.orderNumber} is already ${state === 'Paid' ? 'complete' : 'being processed'}. Check My Orders.`);
    }
    if (state === 'Pending') await markCancelled(earlier._id, 'Replaced by a new checkout');
  }
};

// Used by "retry payment": gives the customer a fresh Checkout Session for the SAME order
export const retryStripePayment = async (order) => {
  if (order.status === 'Cancelled') throw new ApiError(400, 'This order was cancelled');
  if (order.payment.status === 'Paid') throw new ApiError(400, 'This order is already paid');

  if (order.payment.stripeSessionId && UNPAID_OPEN.includes(order.payment.status)) {
    try {
      await expireSession(order.payment.stripeSessionId);
    } catch {
      // already closed or paid: the sync decides below
    }
    const fresh = await syncStripeOrder(await Order.findById(order._id));
    if (fresh.payment.status === 'Paid') return { order: fresh, paymentUrl: null };
    if (fresh.payment.status === 'Processing') throw new ApiError(409, 'Your payment is still being processed. Check My Orders in a few minutes.');
    if (fresh.payment.status === 'Pending') await markCancelled(order._id, 'Payment restarted');
  }

  await ensureStockReserved(order._id);
  const url = await startStripeCheckout(order._id);
  return { order: await Order.findById(order._id), paymentUrl: url };
};

// Customer left Stripe's page: close the open session and release the reserved stock
export const cancelStripePayment = async (order) => {
  if (order.payment.status === 'Paid') throw new ApiError(400, 'This order is already paid');
  // A delayed bank payment may still succeed: never cancel it while Stripe is still processing it
  if (order.payment.status === 'Processing') {
    throw new ApiError(409, 'Your payment is still being processed. Check My Orders in a few minutes.');
  }
  if (order.payment.stripeSessionId && order.payment.status === 'Pending') {
    try {
      await expireSession(order.payment.stripeSessionId);
    } catch {
      // already closed: the sync below decides
    }
    const fresh = await syncStripeOrder(await Order.findById(order._id));
    if (fresh.payment.status === 'Paid') return fresh;
  }
  return markCancelled(order._id, 'Cancelled by the customer');
};
