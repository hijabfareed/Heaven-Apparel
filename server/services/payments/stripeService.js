// ---------------------------------------------------------------------------
// stripeService.js
// Everything that talks to Stripe. Card details never touch our server: the
// customer pays on Stripe's hosted Checkout page and we only receive the
// session id, payment status and webhook events.
//
//   createCheckoutSession(order)  -> Stripe Checkout Session (mode "payment")
//   retrieveSession(id)           -> fresh session from Stripe (server-side truth)
//   expireSession(id)             -> close an open session so it cannot be paid
//   constructWebhookEvent(...)    -> verifies the Stripe-Signature header
//   refundPaymentIntent(pi, id)   -> full refund through the Stripe API
//
// Amounts: prices are PKR. Stripe needs the charge in STRIPE_CURRENCY, so the
// amount is converted with STRIPE_PKR_PER_UNIT and rounded to the smallest unit.
// ---------------------------------------------------------------------------
import Stripe from 'stripe';
import { config } from '../../config/env.js';
import { ApiError } from '../../utils/apiResponse.js';

// Currencies with no minor unit (amount is already whole units). PKR is NOT here (it uses paisa).
const ZERO_DECIMAL = new Set(['bif', 'clp', 'djf', 'gnf', 'jpy', 'kmf', 'krw', 'mga', 'pyg', 'rwf', 'ugx', 'vnd', 'vuv', 'xaf', 'xof', 'xpf']);

// Checkout session lifetime. Stripe accepts 30 minutes to 24 hours; 31 minutes keeps a margin.
const SESSION_MINUTES = 31;

let client = null; // created on first use, or injected by tests

export const isStripeEnabled = () => {
  const { secretKey, webhookSecret, currency, pkrPerUnit } = config.stripe;
  if (!secretKey || !webhookSecret) return false;
  return currency === 'pkr' || pkrPerUnit > 0;
};

const getClient = () => {
  if (!client) {
    if (!config.stripe.secretKey) throw new ApiError(503, 'Card payments are not configured');
    client = new Stripe(config.stripe.secretKey);
  }
  return client;
};

// Tests use this to replace the real Stripe client with a stub
export const setStripeClientForTests = (stub) => {
  client = stub;
};

// Converts a PKR amount into the smallest unit of the Stripe currency (integer)
export const pkrToMinorUnits = (amountPKR) => {
  const { currency, pkrPerUnit } = config.stripe;
  let value = Number(amountPKR);
  if (currency !== 'pkr') {
    if (!(pkrPerUnit > 0)) throw new ApiError(503, 'Card payments are not configured (exchange rate missing)');
    value = value / pkrPerUnit;
  }
  return ZERO_DECIMAL.has(currency) ? Math.round(value) : Math.round(value * 100);
};

// Builds Stripe line items from the order snapshot. Shipping and tax become their own lines
// so the Checkout page total always equals the order total.
const buildLineItems = (order) => {
  const currency = config.stripe.currency;
  const lines = order.items.map((item) => {
    const options = [item.size, item.color].filter(Boolean).join(' / ');
    return {
      quantity: item.quantity,
      price_data: {
        currency,
        unit_amount: pkrToMinorUnits(item.price),
        product_data: {
          name: (options ? `${item.name} (${options})` : item.name).slice(0, 250),
        },
      },
    };
  });
  if (order.shippingFee > 0) {
    lines.push({ quantity: 1, price_data: { currency, unit_amount: pkrToMinorUnits(order.shippingFee), product_data: { name: 'Delivery' } } });
  }
  if (order.taxAmount > 0) {
    lines.push({ quantity: 1, price_data: { currency, unit_amount: pkrToMinorUnits(order.taxAmount), product_data: { name: 'Tax' } } });
  }
  const amount = lines.reduce((sum, l) => sum + l.price_data.unit_amount * l.quantity, 0);
  return { lines, amount, currency };
};

// Creates a hosted Checkout Session for an order. The amount comes ONLY from the order
// snapshot (server-side), never from the browser. Returns { session, amount, currency }.
export const createCheckoutSession = async (order, attempt) => {
  const { lines, amount, currency } = buildLineItems(order);
  const orderId = String(order._id);
  const params = {
    mode: 'payment',
    line_items: lines,
    // Charge only in the configured currency. Without this, Stripe can show and charge the
    // customer in their local currency (e.g. PKR), which the server would not accept as paid.
    adaptive_pricing: { enabled: false },
    // Card only: no bank, Klarna or other test options that Pakistani customers cannot use
    payment_method_types: ['card'],
    // Shows the PKR total on Stripe's page, next to the amount actually charged in USD
    custom_text: {
      submit: {
        message: `Total: Rs. ${Math.round(order.total).toLocaleString('en-PK')}, charged as ${(amount / 100).toFixed(2)} ${currency.toUpperCase()} at today's rate.`,
      },
    },
    // Stripe replaces {CHECKOUT_SESSION_ID} with the real id on redirect
    success_url: `${config.clientUrl}/payment/success/${orderId}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${config.clientUrl}/payment/cancelled/${orderId}`,
    client_reference_id: orderId,
    metadata: { orderId, orderNumber: order.orderNumber },
    payment_intent_data: { metadata: { orderId, orderNumber: order.orderNumber }, description: `Heaven Apparel ${order.orderNumber}` },
    expires_at: Math.floor(Date.now() / 1000) + SESSION_MINUTES * 60,
  };
  if (order.shippingAddress?.email) params.customer_email = order.shippingAddress.email;

  // Idempotency key: a repeated request for the same attempt returns the same session, never a second one
  const session = await getClient().checkout.sessions.create(params, { idempotencyKey: `checkout-${orderId}-${attempt}` });
  return { session, amount, currency };
};

export const retrieveSession = (sessionId) => getClient().checkout.sessions.retrieve(sessionId);

// Closes an open session. Throws if Stripe refuses (for example the session is already paid).
export const expireSession = (sessionId) => getClient().checkout.sessions.expire(sessionId);

// Verifies the webhook signature against the RAW request body. Throws if the signature is wrong.
export const constructWebhookEvent = (rawBody, signature) => {
  if (!config.stripe.webhookSecret) throw new ApiError(503, 'Stripe webhooks are not configured');
  return getClient().webhooks.constructEvent(rawBody, signature, config.stripe.webhookSecret);
};

export const refundPaymentIntent = (paymentIntentId, orderId) =>
  getClient().refunds.create(
    { payment_intent: paymentIntentId, metadata: { orderId } },
    { idempotencyKey: `refund-${orderId}-${paymentIntentId}` }
  );
