// ---------------------------------------------------------------------------
// paymentController.js  (mounted at /api/payments)
//   GET  /methods                      which payment methods are switched on (public)
//   POST /stripe/webhook               Stripe events, signature-checked (no login; raw body)
//   POST /stripe/verify/:id            customer's browser asks us to re-check a Stripe payment
//   POST /:id/retry                    new Checkout Session for the same order (customer)
//   POST /:id/cancel                   customer left Stripe: close the session, release stock
//   POST /easypaisa/:id/initiate       start an Easypaisa payment (inactive until activated)
//   POST /easypaisa/callback           Easypaisa postback (verified before use)
// Order ownership is checked on every route that takes an order id.
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';
import { config } from '../config/env.js';
import Order from '../models/Order.js';
import PaymentEvent from '../models/PaymentEvent.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import { isStripeEnabled, constructWebhookEvent, retrieveSession } from '../services/payments/stripeService.js';
import { isEasypaisaEnabled, initiatePayment, handleCallback } from '../services/payments/easypaisaService.js';
import {
  applyStripeSession,
  syncStripeOrder,
  retryStripePayment,
  cancelStripePayment,
  markFailed,
  markCancelled,
  markRefunded,
} from '../services/payments/paymentService.js';

// The order must exist and belong to the logged-in customer
const ownOrder = async (req) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Order not found');
  const order = await Order.findById(req.params.id);
  if (!order || String(order.user) !== String(req.user._id)) throw new ApiError(404, 'Order not found');
  return order;
};

// GET /api/payments/methods
export const getPaymentMethods = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    methods: [
      { id: 'COD', label: 'Cash on Delivery', enabled: true },
      {
        id: 'STRIPE',
        label: 'Credit / Debit Card',
        enabled: isStripeEnabled(),
        note: isStripeEnabled() ? '' : 'Card payments are not available right now',
        currency: config.stripe.currency.toUpperCase(),
      },
      {
        id: 'EASYPAISA',
        label: 'Easypaisa',
        enabled: isEasypaisaEnabled(),
        note: isEasypaisaEnabled() ? '' : 'Available once the Easypaisa merchant account is activated',
      },
    ],
  });
});

// Handles one verified Stripe event. Every branch re-checks the order and the session with Stripe.
const handleStripeEvent = async (event) => {
  const obj = event.data.object;

  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded': {
      const order = await orderForSession(obj);
      if (order) await applyStripeSession(order, await retrieveSession(obj.id));
      return;
    }
    case 'checkout.session.async_payment_failed': {
      const order = await orderForSession(obj);
      if (order && order.payment.stripeSessionId === obj.id) await markFailed(order._id, 'The bank payment was not completed');
      return;
    }
    case 'checkout.session.expired': {
      const order = await orderForSession(obj);
      if (order && order.payment.stripeSessionId === obj.id) await markCancelled(order._id, 'Checkout session expired');
      return;
    }
    case 'charge.refunded': {
      const order = await Order.findOne({ 'payment.stripePaymentIntentId': String(obj.payment_intent || '') });
      if (!order) return;
      if (obj.refunded) await markRefunded(order._id, obj.refunds?.data?.[0]?.id || '');
      else console.warn(`Order ${order.orderNumber}: partial refund received in Stripe. Only full refunds are recorded.`);
      return;
    }
    default:
      return; // other events are not used
  }
};

// Finds the order a Stripe session belongs to (we store the order id as client_reference_id)
const orderForSession = async (session) => {
  const id = session.client_reference_id || session.metadata?.orderId;
  if (!id || !mongoose.isValidObjectId(id)) return null;
  return Order.findById(id);
};

// POST /api/payments/stripe/webhook  (the body is the RAW bytes, see app.js)
export const stripeWebhook = asyncHandler(async (req, res) => {
  let event;
  try {
    event = constructWebhookEvent(req.body, req.headers['stripe-signature']);
  } catch (err) {
    if (err.status === 503) throw err; // webhook not configured on this server
    console.warn('Stripe webhook rejected: bad signature');
    return res.status(400).json({ success: false, message: 'Invalid signature', data: null });
  }

  // Deduplicate: Stripe may deliver the same event more than once
  try {
    await PaymentEvent.create({ eventId: event.id, gateway: 'STRIPE', type: event.type });
  } catch (err) {
    if (err.code === 11000) return res.json({ received: true, duplicate: true });
    throw err;
  }

  try {
    await handleStripeEvent(event);
  } catch (err) {
    // Forget the event so Stripe's retry is processed, then report the error
    await PaymentEvent.deleteOne({ eventId: event.id });
    throw err;
  }
  res.json({ received: true });
});

// POST /api/payments/stripe/verify/:id  -> the success page calls this; Paid is only set after Stripe confirms it
export const verifyStripePayment = asyncHandler(async (req, res) => {
  const order = await ownOrder(req);
  if (order.paymentMethod !== 'STRIPE') throw new ApiError(400, 'This order was not paid by card');
  const fresh = order.payment.status === 'Paid' ? order : await syncStripeOrder(order);
  sendSuccess(res, { order: fresh }, 'Payment status checked');
});

// POST /api/payments/:id/retry
export const retryPayment = asyncHandler(async (req, res) => {
  const order = await ownOrder(req);
  if (order.paymentMethod !== 'STRIPE') throw new ApiError(400, 'Only card payments can be retried here');
  if (!isStripeEnabled()) throw new ApiError(400, 'Card payments are not available right now');
  const { order: updated, paymentUrl } = await retryStripePayment(order);
  sendSuccess(res, { order: updated, paymentUrl }, paymentUrl ? 'Redirecting to secure payment' : 'Order is already paid');
});

// POST /api/payments/:id/cancel
export const cancelPayment = asyncHandler(async (req, res) => {
  const order = await ownOrder(req);
  if (order.paymentMethod !== 'STRIPE') throw new ApiError(400, 'Only card payments can be cancelled here');
  const updated = await cancelStripePayment(order);
  sendSuccess(res, { order: updated }, 'Payment cancelled');
});

// POST /api/payments/easypaisa/:id/initiate
export const initiateEasypaisa = asyncHandler(async (req, res) => {
  const order = await ownOrder(req);
  if (order.paymentMethod !== 'EASYPAISA') throw new ApiError(400, 'This order was not placed with Easypaisa');
  if (order.payment.status === 'Paid') throw new ApiError(400, 'This order is already paid');
  const form = await initiatePayment(order);
  sendSuccess(res, form, 'Easypaisa payment initiated');
});

// POST /api/payments/easypaisa/callback  (Easypaisa posts here; fields are verified, never trusted directly)
export const easypaisaCallback = asyncHandler(async (req, res) => {
  const result = await handleCallback(req.body || {});
  const target = result.orderId && result.status === 'Paid' ? `/payment/success/${result.orderId}` : `/payment/failed/${result.orderId || ''}`;
  res.redirect(303, `${config.clientUrl}${target}`);
});
