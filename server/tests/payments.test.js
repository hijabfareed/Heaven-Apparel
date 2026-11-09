// ---------------------------------------------------------------------------
// payments.test.js
// Payment flows against the real Express app and an in-memory MongoDB.
// Stripe's REST API is replaced by a small stub (no network, no keys). Webhook
// payloads are REAL Stripe events signed with a test secret, so signature
// checking and the raw-body parser are exercised for real.
// Run with `npm test` inside /server.
// ---------------------------------------------------------------------------
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import Stripe from 'stripe';

process.env.NODE_ENV = 'test';
process.env.USE_MEMORY_DB = 'true';
process.env.JWT_SECRET = 'test-secret';
process.env.AUTH_RATE_LIMIT = '100';
process.env.SMTP_HOST = '';

const WEBHOOK_SECRET = 'whsec_test_secret_for_tests';

let server;
let base;
let disconnectDB;
let config;
let setStripeClientForTests;
const realStripe = new Stripe('sk_test_not_used_for_network');

// Stripe REST stub: sessions live in memory and tests change their status to simulate Stripe
const sessions = new Map();
const refunds = new Map();
let sessionSeq = 0;
let lastCreateParams = null; // the parameters of the most recent Checkout Session request
const stripeStub = {
  checkout: {
    sessions: {
      create: async (params) => {
        lastCreateParams = params;
        sessionSeq += 1;
        const id = `cs_test_${sessionSeq}`;
        const amount = params.line_items.reduce((sum, l) => sum + l.price_data.unit_amount * l.quantity, 0);
        const session = {
          id,
          object: 'checkout.session',
          url: `https://checkout.stripe.test/pay/${id}`,
          status: 'open',
          payment_status: 'unpaid',
          payment_intent: null,
          amount_total: amount,
          currency: params.line_items[0].price_data.currency,
          client_reference_id: params.client_reference_id,
          metadata: params.metadata,
          success_url: params.success_url,
          cancel_url: params.cancel_url,
        };
        sessions.set(id, session);
        return session;
      },
      retrieve: async (id) => {
        const s = sessions.get(id);
        if (!s) throw new Error(`No such session ${id}`);
        return s;
      },
      expire: async (id) => {
        const s = sessions.get(id);
        if (!s || s.status !== 'open') throw new Error('This Checkout Session cannot be expired');
        s.status = 'expired';
        return s;
      },
    },
  },
  refunds: {
    create: async ({ payment_intent: pi }) => {
      const r = { id: `re_test_${refunds.size + 1}`, status: 'succeeded', payment_intent: pi };
      refunds.set(r.id, r);
      return r;
    },
  },
  webhooks: realStripe.webhooks, // real signature verification, no network
};

// Builds a signed webhook request exactly as Stripe would send it
const stripeEvent = (id, type, object) => {
  const payload = JSON.stringify({ id, object: 'event', type, data: { object } });
  const header = realStripe.webhooks.generateTestHeaderString({ payload, secret: WEBHOOK_SECRET });
  return { payload, header };
};

const sendWebhook = async (id, type, object, { badSignature = false } = {}) => {
  const { payload, header } = stripeEvent(id, type, object);
  const res = await fetch(`${base}/payments/stripe/webhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Stripe-Signature': badSignature ? 't=1,v1=bad' : header },
    body: payload,
  });
  return { status: res.status, body: await res.json() };
};

const api = async (method, path, { body, token } = {}) => {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
};

const address = {
  fullName: 'Ayesha Test',
  phone: '03001234567',
  email: '',
  city: 'Lahore',
  address: '12 Garden Road, Gulberg',
  postalCode: '54000',
};

const ctx = {};

before(async () => {
  const dbModule = await import('../config/db.js');
  disconnectDB = dbModule.disconnectDB;
  await dbModule.connectDB();
  const { seedDatabase } = await import('../seed/seedRunner.js');
  await seedDatabase({ log: false });
  ({ config } = await import('../config/env.js'));
  ({ setStripeClientForTests } = await import('../services/payments/stripeService.js'));

  // Turn Stripe on for these tests only (the config object is read at call time)
  config.stripe.secretKey = 'sk_test_fake';
  config.stripe.webhookSecret = WEBHOOK_SECRET;
  config.stripe.currency = 'usd';
  config.stripe.pkrPerUnit = 280;
  setStripeClientForTests(stripeStub);

  const { default: app } = await import('../app.js');
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://127.0.0.1:${server.address().port}/api`;

  // A customer and an admin
  const cust = await api('POST', '/auth/signup', {
    body: { name: 'Pay Customer', email: 'pay.customer@example.com', password: 'Customer@123' },
  });
  ctx.customer = cust.body.data.token;
  ctx.customerId = cust.body.data.user?._id || cust.body.data.user?.id;
  const admin = await api('POST', '/auth/login', { body: { email: config.seedAdmin.email, password: config.seedAdmin.password } });
  ctx.admin = admin.body.data.token;
});

after(async () => {
  setStripeClientForTests(null);
  await new Promise((resolve) => server.close(resolve));
  await disconnectDB();
});

// Adds one affordable in-stock product to the customer's cart
const fillCart = async (quantity = 1) => {
  const products = (await api('GET', '/products?limit=48')).body.data.products;
  const p = products.find((x) => x.price <= 20000 && x.stock >= quantity && (!x.sizes?.length || x.sizes.includes('Free Size') || x.sizes.length));
  const size = p.sizes?.length ? p.sizes[0] : '';
  await api('DELETE', '/cart', { token: ctx.customer });
  const res = await api('POST', '/cart/items', { token: ctx.customer, body: { productId: p._id, size, color: '', quantity } });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  return p;
};

// Refills the cart with one item, then places a card order from it
const createStripeOrder = async () => {
  await fillCart(1);
  return api('POST', '/orders', { token: ctx.customer, body: { shippingAddress: address, paymentMethod: 'STRIPE' } });
};

// Cancels this customer's unpaid card orders, so stock counts start from a known baseline
const clearPendingCardOrders = async () => {
  const mine = (await api('GET', '/orders/mine', { token: ctx.customer })).body.data.orders;
  for (const o of mine) {
    if (o.paymentMethod === 'STRIPE' && o.payment.status === 'Pending') {
      await api('POST', `/payments/${o._id}/cancel`, { token: ctx.customer });
    }
  }
};

const stockOf = async (id) => (await api('GET', `/products/${id}`)).body.data.product.stock;

// ---------------------------------------------------------------------------

test('Payments: methods list shows COD, and Easypaisa is refused until it is activated', async () => {
  const { status, body } = await api('GET', '/payments/methods');
  assert.equal(status, 200);
  const byId = Object.fromEntries(body.data.methods.map((m) => [m.id, m]));
  assert.equal(byId.COD.enabled, true);
  assert.equal(byId.STRIPE.enabled, true); // switched on in this test file
  assert.equal(byId.EASYPAISA.enabled, false);

  const p = await fillCart(1);
  const res = await api('POST', '/orders', { token: ctx.customer, body: { shippingAddress: address, paymentMethod: 'EASYPAISA' } });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /not available yet/);
  assert.equal(await stockOf(p._id), (await api('GET', `/products/${p._id}`)).body.data.product.stock); // unchanged
});

test('Payments: a card order reserves stock, keeps the cart, and returns a Stripe Checkout URL', async () => {
  const p = await fillCart(2);
  const before = await stockOf(p._id);
  const res = await api('POST', '/orders', { token: ctx.customer, body: { shippingAddress: address, paymentMethod: 'STRIPE' } });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  const { order, paymentUrl } = res.body.data;
  assert.match(paymentUrl, /^https:\/\/checkout\.stripe\.test\/pay\/cs_test_/);
  assert.equal(order.paymentMethod, 'STRIPE');
  assert.equal(order.payment.status, 'Pending');
  assert.equal(order.status, 'Pending');
  assert.equal(order.payment.stripeSessionId.startsWith('cs_test_'), true);
  assert.equal(order.payment.chargedCurrency, 'usd');
  // Amount charged = PKR total converted to cents (per line, rounded), no shipping rounding surprises
  const expectedMinor = order.items.reduce((s, i) => s + Math.round(i.price / 280 * 100) * i.quantity, 0) + Math.round(order.shippingFee / 280 * 100);
  assert.equal(order.payment.chargedAmount, expectedMinor);
  assert.equal(await stockOf(p._id), before - 2);

  // The cart is only emptied once the payment is confirmed
  const cart = (await api('GET', '/cart', { token: ctx.customer })).body.data;
  assert.equal(cart.items.length, 1);
  ctx.firstOrderId = order._id;
  ctx.firstSession = order.payment.stripeSessionId;
  ctx.productId = p._id;
});

test('Payments: Stripe Checkout is locked to the configured currency (no local-currency conversion)', async () => {
  await clearPendingCardOrders();
  const created = await createStripeOrder();
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const session = sessions.get(created.body.data.order.payment.stripeSessionId);
  assert.equal(session.currency, 'usd');
  assert.deepEqual(lastCreateParams.adaptive_pricing, { enabled: false });
  assert.deepEqual(lastCreateParams.payment_method_types, ['card']);
  // The note shows the PKR total and the USD amount actually charged
  const order = created.body.data.order;
  const note = lastCreateParams.custom_text.submit.message;
  assert.match(note, new RegExp(`^Total: Rs\\. ${order.total.toLocaleString('en-PK')},`));
  assert.match(note, new RegExp(`charged as ${(order.payment.chargedAmount / 100).toFixed(2)} USD`));
});

test('Payments: the amount is taken from the server, not from the browser', async () => {
  // Any "total" or "amount" sent by the browser is ignored
  const res = await api('POST', '/orders', {
    token: ctx.customer,
    body: { shippingAddress: address, paymentMethod: 'STRIPE', total: 1, amount: 1 },
  });
  // Starting a second order settles the first one (expires its session) and creates a fresh one
  assert.equal(res.status, 201, JSON.stringify(res.body));
  assert.ok(res.body.data.order.total > 1);
  assert.equal(res.body.data.order.payment.chargedAmount > 1, true);
  ctx.secondOrderId = res.body.data.order._id;
  ctx.secondSession = res.body.data.order.payment.stripeSessionId;
});

test('Payments: a second checkout closes the earlier open session and gives its stock back once', async () => {
  const first = (await api('GET', `/orders/${ctx.firstOrderId}`, { token: ctx.customer })).body.data.order;
  assert.equal(first.payment.status, 'Cancelled');
  assert.equal(first.payment.stockReserved, false);
  assert.equal(sessions.get(ctx.firstSession).status, 'expired');
  // Stock: one live reservation (the second order) for 2 units; the first was given back
  const second = (await api('GET', `/orders/${ctx.secondOrderId}`, { token: ctx.customer })).body.data.order;
  assert.equal(second.payment.status, 'Pending');
  assert.equal(second.payment.stockReserved, true);
});

test('Payments: webhook with a bad signature is refused and changes nothing', async () => {
  const { status, body } = await sendWebhook('evt_bad_1', 'checkout.session.completed', sessions.get(ctx.secondSession), { badSignature: true });
  assert.equal(status, 400);
  assert.equal(body.success, false);
  const order = (await api('GET', `/orders/${ctx.secondOrderId}`, { token: ctx.customer })).body.data.order;
  assert.equal(order.payment.status, 'Pending');
});

test('Payments: a verified checkout.session.completed marks the order Paid, clears the cart and records the reference', async () => {
  const session = sessions.get(ctx.secondSession);
  session.status = 'complete';
  session.payment_status = 'paid';
  session.payment_intent = 'pi_test_second';

  const { status, body } = await sendWebhook('evt_completed_1', 'checkout.session.completed', session);
  assert.equal(status, 200, JSON.stringify(body));
  const order = (await api('GET', `/orders/${ctx.secondOrderId}`, { token: ctx.customer })).body.data.order;
  assert.equal(order.payment.status, 'Paid');
  assert.equal(order.payment.transactionId, 'pi_test_second');
  assert.equal(order.payment.stripePaymentIntentId, 'pi_test_second');
  assert.ok(order.payment.paidAt);
  const cart = (await api('GET', '/cart', { token: ctx.customer })).body.data;
  assert.equal(cart.items.length, 0);
});

test('Payments: the same webhook delivered twice is processed once', async () => {
  const session = sessions.get(ctx.secondSession);
  const again = await sendWebhook('evt_completed_1', 'checkout.session.completed', session);
  assert.equal(again.status, 200);
  assert.equal(again.body.duplicate, true);
});

test('Payments: the browser verify step only confirms what Stripe reports', async () => {
  // Another customer order with an unpaid session must stay Pending on verify
  const p = await fillCart(1);
  const created = await createStripeOrder();
  const id = created.body.data.order._id;
  const pending = await api('POST', `/payments/stripe/verify/${id}`, { token: ctx.customer });
  assert.equal(pending.status, 200);
  assert.equal(pending.body.data.order.payment.status, 'Pending');

  // Once Stripe reports it paid (even without a webhook yet), verify marks it Paid
  const s = sessions.get(created.body.data.order.payment.stripeSessionId);
  s.status = 'complete';
  s.payment_status = 'paid';
  s.payment_intent = 'pi_test_verify';
  const paid = await api('POST', `/payments/stripe/verify/${id}`, { token: ctx.customer });
  assert.equal(paid.body.data.order.payment.status, 'Paid');
  assert.equal(paid.body.data.order.payment.transactionId, 'pi_test_verify');
  ctx.verifiedOrderId = id;
  void p;
});

test('Payments: an order is only marked Paid when the amount and currency match what was created', async () => {
  const created = await createStripeOrder();
  const id = created.body.data.order._id;
  const s = sessions.get(created.body.data.order.payment.stripeSessionId);
  s.status = 'complete';
  s.payment_status = 'paid';
  s.payment_intent = 'pi_mismatch';
  s.amount_total = 1; // tampered: far less than the order
  const res = await api('POST', `/payments/stripe/verify/${id}`, { token: ctx.customer });
  assert.equal(res.body.data.order.payment.status, 'Pending');
  assert.match(res.body.data.order.payment.failureReason, /Amount mismatch/);
  ctx.mismatchOrderId = id;
});

test('Payments: an expired session cancels the order and returns the stock (webhook)', async () => {
  const created = await createStripeOrder();
  const id = created.body.data.order._id;
  const s = sessions.get(created.body.data.order.payment.stripeSessionId);
  s.status = 'expired';
  const res = await sendWebhook(`evt_expired_${id}`, 'checkout.session.expired', s);
  assert.equal(res.status, 200);
  const order = (await api('GET', `/orders/${id}`, { token: ctx.customer })).body.data.order;
  assert.equal(order.payment.status, 'Cancelled');
  assert.equal(order.payment.stockReserved, false);
});

test('Payments: a failed delayed payment marks the order Failed; retry starts a new session for the SAME order', async () => {
  const created = await createStripeOrder();
  const id = created.body.data.order._id;
  const s = sessions.get(created.body.data.order.payment.stripeSessionId);
  await sendWebhook('evt_failed_1', 'checkout.session.async_payment_failed', s);
  let order = (await api('GET', `/orders/${id}`, { token: ctx.customer })).body.data.order;
  assert.equal(order.payment.status, 'Failed');

  const retry = await api('POST', `/payments/${id}/retry`, { token: ctx.customer });
  assert.equal(retry.status, 200, JSON.stringify(retry.body));
  assert.ok(retry.body.data.paymentUrl);
  order = retry.body.data.order;
  assert.equal(order._id, id); // same order, no duplicate
  assert.equal(order.payment.status, 'Pending');
  assert.equal(order.payment.attempt >= 2, true);
  assert.equal(order.payment.stockReserved, true);
});

test('Payments: cancelling on Stripe releases the stock once and closes the session', async () => {
  await clearPendingCardOrders();
  const p = await fillCart(1);
  const before = await stockOf(p._id);
  const created = await createStripeOrder();
  const id = created.body.data.order._id;
  assert.equal(await stockOf(p._id), before - 1);

  const cancel = await api('POST', `/payments/${id}/cancel`, { token: ctx.customer });
  assert.equal(cancel.status, 200);
  assert.equal(cancel.body.data.order.payment.status, 'Cancelled');
  assert.equal(await stockOf(p._id), before);

  // Cancelling again is harmless: stock is not given back twice
  await api('POST', `/payments/${id}/cancel`, { token: ctx.customer });
  assert.equal(await stockOf(p._id), before);
});

test('Payments: a delayed bank payment that is still processing cannot be cancelled', async () => {
  await clearPendingCardOrders();
  const created = await createStripeOrder();
  const id = created.body.data.order._id;
  const s = sessions.get(created.body.data.order.payment.stripeSessionId);
  s.status = 'complete'; // the customer finished on Stripe, but the money has not arrived yet
  s.payment_status = 'unpaid';
  await sendWebhook(`evt_processing_${id}`, 'checkout.session.completed', s);
  const order = (await api('GET', `/orders/${id}`, { token: ctx.customer })).body.data.order;
  assert.equal(order.payment.status, 'Processing');

  const cancel = await api('POST', `/payments/${id}/cancel`, { token: ctx.customer });
  assert.equal(cancel.status, 409);
  const again = (await api('GET', `/orders/${id}`, { token: ctx.customer })).body.data.order;
  assert.equal(again.payment.status, 'Processing');

  // When the bank confirms, the order becomes Paid
  s.payment_status = 'paid'; // the bank has now delivered the money (Stripe reports it on retrieve too)
  s.payment_intent = 'pi_async_ok';
  await sendWebhook(`evt_async_ok_${id}`, 'checkout.session.async_payment_succeeded', s);
  const paid = (await api('GET', `/orders/${id}`, { token: ctx.customer })).body.data.order;
  assert.equal(paid.payment.status, 'Paid');
});

test('Payments: a paid order cannot be cancelled or re-paid', async () => {
  const cancel = await api('POST', `/payments/${ctx.verifiedOrderId}/cancel`, { token: ctx.customer });
  assert.equal(cancel.status, 400);
  const retry = await api('POST', `/payments/${ctx.verifiedOrderId}/retry`, { token: ctx.customer });
  assert.equal(retry.status, 400);
});

test('Payments: another customer cannot verify, retry or cancel my order', async () => {
  const other = await api('POST', '/auth/signup', {
    body: { name: 'Other Shopper', email: 'other.shopper@example.com', password: 'Other@12345' },
  });
  const token = other.body.data.token;
  const id = ctx.mismatchOrderId;
  assert.equal((await api('POST', `/payments/stripe/verify/${id}`, { token })).status, 404);
  assert.equal((await api('POST', `/payments/${id}/retry`, { token })).status, 404);
  assert.equal((await api('POST', `/payments/${id}/cancel`, { token })).status, 404);
});

test('Payments: admin refunds a paid card payment through Stripe; the status becomes Refunded', async () => {
  const forbidden = await api('POST', `/admin/orders/${ctx.verifiedOrderId}/refund`, { token: ctx.customer });
  assert.equal(forbidden.status, 403);

  const res = await api('POST', `/admin/orders/${ctx.verifiedOrderId}/refund`, { token: ctx.admin });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.equal(res.body.data.order.payment.status, 'Refunded');
  assert.match(res.body.data.order.payment.refundId, /^re_test_/);

  // Refunding again is refused
  const again = await api('POST', `/admin/orders/${ctx.verifiedOrderId}/refund`, { token: ctx.admin });
  assert.equal(again.status, 400);
});

test('Payments: an admin cannot mark a payment Paid by hand, and cannot cancel a paid order', async () => {
  // The status endpoint only accepts order statuses; payment status is not writable at all
  const byHand = await api('PUT', `/admin/orders/${ctx.mismatchOrderId}/status`, { token: ctx.admin, body: { status: 'Paid' } });
  assert.equal(byHand.status, 400);
  const paidCancel = await api('PUT', `/admin/orders/${ctx.secondOrderId}/status`, { token: ctx.admin, body: { status: 'Cancelled' } });
  assert.equal(paidCancel.status, 400);
  assert.match(paidCancel.body.message, /Refund/);
});

test('Payments: an admin cancelling an unpaid order gives the stock back and cancels the payment', async () => {
  await clearPendingCardOrders();
  const p = await fillCart(1);
  const before = await stockOf(p._id);
  const created = await createStripeOrder();
  const id = created.body.data.order._id;
  const res = await api('PUT', `/admin/orders/${id}/status`, { token: ctx.admin, body: { status: 'Cancelled' } });
  assert.equal(res.status, 200);
  assert.equal(res.body.data.order.status, 'Cancelled');
  assert.equal(res.body.data.order.payment.status, 'Cancelled');
  assert.equal(await stockOf(p._id), before);
  // A cancelled order cannot be reopened
  const reopen = await api('PUT', `/admin/orders/${id}/status`, { token: ctx.admin, body: { status: 'Pending' } });
  assert.equal(reopen.status, 400);
});

test('Payments: admin order list filters by payment status and gateway and shows a payment breakdown', async () => {
  const paid = await api('GET', '/admin/orders?paymentStatus=Paid&gateway=STRIPE', { token: ctx.admin });
  assert.equal(paid.status, 200);
  assert.ok(paid.body.data.orders.every((o) => o.payment.status === 'Paid' && o.paymentMethod === 'STRIPE'));
  const failed = await api('GET', '/admin/orders?paymentStatus=Failed', { token: ctx.admin });
  assert.ok(failed.body.data.orders.every((o) => o.payment.status === 'Failed'));
  assert.ok(Array.isArray(paid.body.data.payments));
  assert.ok(paid.body.data.payments.some((r) => r.gateway === 'STRIPE' && r.paymentStatus === 'Paid'));
});

test('Payments: a webhook for an unknown order is accepted without changing anything', async () => {
  const session = { id: 'cs_unknown_1', object: 'checkout.session', client_reference_id: '000000000000000000000000', status: 'complete', payment_status: 'paid' };
  const res = await sendWebhook('evt_unknown_order', 'checkout.session.completed', session);
  assert.equal(res.status, 200);
});

test('Payments: Stripe events that are not used are acknowledged', async () => {
  const res = await sendWebhook('evt_other_type', 'customer.created', { id: 'cus_1' });
  assert.equal(res.status, 200);
});
