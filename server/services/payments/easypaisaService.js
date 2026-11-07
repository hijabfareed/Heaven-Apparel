// ---------------------------------------------------------------------------
// easypaisaService.js
// Easypaisa integration STRUCTURE. It is not active yet, on purpose.
//
// Why it is inactive: the official Easypaisa merchant integration guide is
// only available to the merchant after onboarding (merchantportal.easypaisa.com.pk
// does not expose its API documentation publicly). Exact request fields, the
// signature (hash) algorithm and parameter order, the sandbox and production
// URLs, and the status-inquiry API must come from that guide. Nothing below
// invents them.
//
// To activate Easypaisa:
//   1. Get store id, hash key, checkout URL and status-inquiry URL from Easypaisa.
//   2. Implement signRequest(), verifyCallbackSignature() and inquireStatus()
//      exactly as the official guide says.
//   3. Set EASYPAISA_SPEC_IMPLEMENTED = true below and EASYPAISA_ENABLED=true in .env.
//
// Until then: the checkout shows Easypaisa as "not available yet" and every
// function here refuses with 503. No payment is ever marked Paid from a
// browser redirect or a callback alone: a payment becomes Paid only after the
// status-inquiry API confirms it (see handleCallback).
// ---------------------------------------------------------------------------
import { config } from '../../config/env.js';
import { ApiError } from '../../utils/apiResponse.js';
import Order from '../../models/Order.js';
import { markPaid, markFailed } from './paymentService.js';

// Flip to true only after the official signing and inquiry code has been written and tested
const EASYPAISA_SPEC_IMPLEMENTED = false;

export const isEasypaisaEnabled = () => {
  const { enabled, storeId, hashKey, checkoutUrl, statusUrl } = config.easypaisa;
  return EASYPAISA_SPEC_IMPLEMENTED && enabled && Boolean(storeId && hashKey && checkoutUrl && statusUrl);
};

const notReady = () => new ApiError(503, 'Easypaisa payments are not available yet');

// Merchant order reference for one payment attempt. Unique per attempt so a retry never reuses a reference.
export const makeOrderRef = (order, attempt) => `${order.orderNumber.replace(/[^A-Za-z0-9]/g, '')}${attempt}`;

// Builds the signed fields for the hosted payment form. Not implemented until the official spec is available.
// eslint-disable-next-line no-unused-vars
export const signRequest = (fields) => {
  throw notReady();
};

// Checks the signature on a callback/postback from Easypaisa. Not implemented until the official spec is available.
// eslint-disable-next-line no-unused-vars
export const verifyCallbackSignature = (payload) => {
  throw notReady();
};

// Asks Easypaisa directly for the status of a transaction (server-to-server). Not implemented yet.
// eslint-disable-next-line no-unused-vars
export const inquireStatus = (orderRef) => {
  throw notReady();
};

// Starts an Easypaisa payment for an order: returns the URL and fields for an auto-submitted form.
export const initiatePayment = async (order) => {
  if (!isEasypaisaEnabled()) throw notReady();
  const attempt = (order.payment.attempt || 0) + 1;
  const orderRef = makeOrderRef(order, attempt);
  await Order.updateOne({ _id: order._id }, { $set: { 'payment.attempt': attempt, 'payment.easypaisaOrderRef': orderRef, 'payment.status': 'Pending' } });
  return { url: config.easypaisa.checkoutUrl, fields: signRequest({ orderRef }) };
};

// Handles the callback from Easypaisa. The callback fields are NEVER trusted on their own:
// the signature is checked, then the status is confirmed with the status-inquiry API.
export const handleCallback = async (payload) => {
  if (!isEasypaisaEnabled()) throw notReady();
  verifyCallbackSignature(payload);
  const orderRef = String(payload.orderRefNum || '');
  const confirmed = await inquireStatus(orderRef);
  const found = await Order.findOne({ 'payment.easypaisaOrderRef': orderRef });
  if (!found) return { ok: false, orderId: '', status: '' };
  let order = found;
  if (confirmed.paid) {
    order = (await markPaid(found._id, { transactionId: confirmed.transactionId, chargedAmount: confirmed.amount, chargedCurrency: 'PKR' })).order;
  } else if (confirmed.failed) {
    order = await markFailed(found._id, confirmed.reason || 'Easypaisa reported the payment as unsuccessful');
  }
  return { ok: true, orderId: String(found._id), status: order.payment.status };
};
