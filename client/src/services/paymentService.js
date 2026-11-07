// ---------------------------------------------------------------------------
// paymentService.js
// Browser calls for online payments. The browser never decides that a payment
// succeeded: it only asks the server, which checks with the gateway.
// ---------------------------------------------------------------------------
import api from './api.js';

// Which payment methods are switched on: [{ id, label, enabled, note }]
export const fetchPaymentMethods = async () => (await api.get('/payments/methods')).data.data.methods;

// Asks the server to check the card payment with Stripe. Returns the order (payment.status is authoritative).
export const verifyStripePayment = async (orderId) => (await api.post(`/payments/stripe/verify/${orderId}`)).data.data.order;

// New Stripe Checkout Session for the same order. Returns { order, paymentUrl }.
export const retryPayment = async (orderId) => (await api.post(`/payments/${orderId}/retry`)).data.data;

// The customer left the Stripe page: closes the open session and releases the reserved stock.
export const cancelPayment = async (orderId) => (await api.post(`/payments/${orderId}/cancel`)).data.data.order;
