// ---------------------------------------------------------------------------
// api.test.js
// End-to-end API tests using Node's built-in test runner (no extra library).
// Run with `npm test` inside /server. It starts the real Express app against a
// throw-away in-memory MongoDB, seeds it, then calls every endpoint over HTTP.
// ---------------------------------------------------------------------------
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

// Configure BEFORE the app modules are imported (config reads env at import time)
process.env.NODE_ENV = 'test';
process.env.USE_MEMORY_DB = 'true';
process.env.JWT_SECRET = 'test-secret';

let server;
let base;
let disconnectDB;

// Tiny fetch wrapper: returns { status, body } and attaches the bearer token
const api = async (method, path, { body, token } = {}) => {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
};

// Shared state between tests (they run in order)
const ctx = {};

before(async () => {
  const { connectDB, disconnectDB: close } = await import('../config/db.js');
  disconnectDB = close;
  await connectDB();
  // Seed data exists from Day 6 onwards; ignore if the module is not there yet
  try {
    const { seedDatabase } = await import('../seed/seedRunner.js');
    await seedDatabase({ log: false });
  } catch (err) {
    if (err.code !== 'ERR_MODULE_NOT_FOUND') throw err;
  }
  const { default: app } = await import('../app.js');
  await new Promise((resolve) => {
    server = app.listen(0, resolve); // port 0 = any free port
  });
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await disconnectDB();
});

// ============================ DAY 1 =========================================
test('Day 1: GET /health reports API and database status', async () => {
  const { status, body } = await api('GET', '/health');
  assert.equal(status, 200);
  assert.equal(body.success, true);
  assert.equal(body.data.db, 'connected');
});

test('Day 1: unknown route returns the standard 404 error format', async () => {
  const { status, body } = await api('GET', '/nope');
  assert.equal(status, 404);
  assert.equal(body.success, false);
});

// ============================ DAY 4 =========================================
test('Day 4: signup creates a user and never returns the password', async () => {
  const { status, body } = await api('POST', '/auth/signup', {
    body: { name: 'Test Customer', email: 'customer@example.com', password: 'Secret123' },
  });
  assert.equal(status, 201);
  assert.ok(body.data.token);
  assert.equal(body.data.user.role, 'user');
  assert.equal(body.data.user.password, undefined);
  ctx.userToken = body.data.token;
});

test('Day 4: signup rejects duplicate email, weak password and bad email', async () => {
  const dup = await api('POST', '/auth/signup', {
    body: { name: 'Again', email: 'customer@example.com', password: 'Secret123' },
  });
  assert.equal(dup.status, 409);

  const weak = await api('POST', '/auth/signup', {
    body: { name: 'Weak', email: 'weak@example.com', password: 'short' },
  });
  assert.equal(weak.status, 400);

  const badEmail = await api('POST', '/auth/signup', {
    body: { name: 'Bad', email: 'not-an-email', password: 'Secret123' },
  });
  assert.equal(badEmail.status, 400);
});

test('Day 4: signup cannot self-assign the admin role', async () => {
  const { body } = await api('POST', '/auth/signup', {
    body: { name: 'Sneaky', email: 'sneaky@example.com', password: 'Secret123', role: 'admin' },
  });
  assert.equal(body.data.user.role, 'user');
});

test('Day 4: login works with correct password, fails with wrong one', async () => {
  const ok = await api('POST', '/auth/login', { body: { email: 'customer@example.com', password: 'Secret123' } });
  assert.equal(ok.status, 200);
  assert.ok(ok.body.data.token);

  const bad = await api('POST', '/auth/login', { body: { email: 'customer@example.com', password: 'Wrong1234' } });
  assert.equal(bad.status, 401);
});

test('Day 4: /auth/me requires a valid token', async () => {
  const noToken = await api('GET', '/auth/me');
  assert.equal(noToken.status, 401);

  const garbage = await api('GET', '/auth/me', { token: 'abc.def.ghi' });
  assert.equal(garbage.status, 401);

  const me = await api('GET', '/auth/me', { token: ctx.userToken });
  assert.equal(me.status, 200);
  assert.equal(me.body.data.user.email, 'customer@example.com');
});

// ============================ DAY 6 =========================================
test('Day 6: seed created 7 categories and 28 products (4 per category)', async () => {
  const cats = await api('GET', '/categories');
  assert.equal(cats.body.data.categories.length, 7);

  const all = await api('GET', '/products?limit=48');
  assert.equal(all.body.data.pagination.total, 28);

  // every category has exactly 4 products assigned to it
  const Product = (await import('../models/Product.js')).default;
  const counts = await Product.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }]);
  assert.equal(counts.length, 7);
  assert.ok(counts.every((c) => c.n === 4));
});

test('Day 6: seeded admin can log in with role admin', async () => {
  const { config } = await import('../config/env.js');
  const { status, body } = await api('POST', '/auth/login', {
    body: { email: config.seedAdmin.email, password: config.seedAdmin.password },
  });
  assert.equal(status, 200);
  assert.equal(body.data.user.role, 'admin');
  ctx.adminToken = body.data.token;
});

// ============================ DAY 7 =========================================
test('Day 7: product list filters by category, price and size, and sorts', async () => {
  const unst = await api('GET', '/products?category=unstitched');
  assert.equal(unst.body.data.products.length, 4);
  assert.ok(unst.body.data.products.every((p) => p.category.slug === 'unstitched'));

  const priced = await api('GET', '/products?minPrice=10000&maxPrice=13000&sort=price-asc&limit=48');
  const prices = priced.body.data.products.map((p) => p.price);
  assert.ok(prices.length > 0);
  assert.ok(prices.every((p) => p >= 10000 && p <= 13000));
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b));

  const sized = await api('GET', '/products?size=XL&limit=48');
  assert.ok(sized.body.data.products.every((p) => p.sizes.includes('XL')));

  const colored = await api('GET', '/products?color=black&limit=48');
  assert.ok(colored.body.data.products.length > 0);
});

test('Day 7: pagination returns page metadata', async () => {
  const { body } = await api('GET', '/products?limit=5&page=2');
  assert.equal(body.data.products.length, 5);
  assert.equal(body.data.pagination.page, 2);
  assert.equal(body.data.pagination.pages, 6);
});

test('Day 7: smart categories include flagged products (sale, new arrivals)', async () => {
  const sale = await api('GET', '/products?category=sale&limit=48');
  assert.ok(sale.body.data.products.every((p) => p.oldPrice > p.price));
  const fresh = await api('GET', '/products?category=new-arrivals&limit=48');
  assert.ok(fresh.body.data.products.length >= 4);
});

test('Day 7: get product by slug and by id; 404 for unknown', async () => {
  const bySlug = await api('GET', '/products/mustard-karandi');
  assert.equal(bySlug.status, 200);
  assert.equal(bySlug.body.data.product.name, 'Mustard Karandi');
  const id = bySlug.body.data.product._id;

  const byId = await api('GET', `/products/${id}`);
  assert.equal(byId.body.data.product.slug, 'mustard-karandi');

  const related = await api('GET', '/products/mustard-karandi/related');
  assert.equal(related.body.data.products.length, 3);

  const missing = await api('GET', '/products/does-not-exist');
  assert.equal(missing.status, 404);
});

test('Day 7: formals over Rs. 90,000 are flagged inquiry-only', async () => {
  const { body } = await api('GET', '/products?category=formals');
  assert.ok(body.data.products.every((p) => p.isInquiryOnly === true));
  const luxury = await api('GET', '/products?category=luxury-pret');
  assert.ok(luxury.body.data.products.every((p) => p.isInquiryOnly === false));
});

test('Day 7: product create/update/delete is admin only', async () => {
  const cats = (await api('GET', '/categories')).body.data.categories;
  const payload = {
    name: 'Test Piece', fabric: 'Cotton Lawn', description: 'A test product for the API suite.',
    category: cats[1]._id, price: 7000, stock: 5, sizes: 'S,M', colors: 'Black',
    images: '/assets/products/pret-pink-solid.jpg',
  };

  const anon = await api('POST', '/products', { body: payload });
  assert.equal(anon.status, 401);
  const customer = await api('POST', '/products', { body: payload, token: ctx.userToken });
  assert.equal(customer.status, 403);

  const invalid = await api('POST', '/products', { body: { ...payload, price: -5 }, token: ctx.adminToken });
  assert.equal(invalid.status, 400);

  const created = await api('POST', '/products', { body: payload, token: ctx.adminToken });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.product.slug, 'test-piece');
  assert.deepEqual(created.body.data.product.sizes, ['S', 'M']);
  const id = created.body.data.product._id;

  const updated = await api('PUT', `/products/${id}`, { body: { price: 7500 }, token: ctx.adminToken });
  assert.equal(updated.body.data.product.price, 7500);

  const removed = await api('DELETE', `/products/${id}`, { token: ctx.adminToken });
  assert.equal(removed.status, 200);
  const gone = await api('GET', `/products/${id}`);
  assert.equal(gone.status, 404);
});

// ============================ DAY 11 ========================================
test('Day 11: cart requires login', async () => {
  const { status } = await api('GET', '/cart');
  assert.equal(status, 401);
});

test('Day 11: add, merge duplicates, update and remove cart items with server totals', async () => {
  const karandi = (await api('GET', '/products/mustard-karandi')).body.data.product;
  const khaddar = (await api('GET', '/products/forest-khaddar')).body.data.product;

  const add1 = await api('POST', '/cart/items', { token: ctx.userToken, body: { productId: karandi._id, quantity: 1 } });
  assert.equal(add1.status, 201);
  // same product again merges into one line
  const add2 = await api('POST', '/cart/items', { token: ctx.userToken, body: { productId: karandi._id, quantity: 1 } });
  assert.equal(add2.body.data.items.length, 1);
  assert.equal(add2.body.data.items[0].quantity, 2);
  assert.equal(add2.body.data.subtotal, karandi.price * 2);

  // sized product needs a valid size
  const noSize = await api('POST', '/cart/items', { token: ctx.userToken, body: { productId: khaddar._id, size: 'XXL' } });
  assert.equal(noSize.status, 400);
  const withSize = await api('POST', '/cart/items', { token: ctx.userToken, body: { productId: khaddar._id, size: 'M' } });
  assert.equal(withSize.body.data.items.length, 2);
  assert.equal(withSize.body.data.subtotal, karandi.price * 2 + khaddar.price);

  const lineId = withSize.body.data.items[1]._id;
  const upd = await api('PUT', `/cart/items/${lineId}`, { token: ctx.userToken, body: { quantity: 3 } });
  assert.equal(upd.body.data.itemCount, 5);
  const tooMany = await api('PUT', `/cart/items/${lineId}`, { token: ctx.userToken, body: { quantity: 99 } });
  assert.equal(tooMany.status, 400);

  const rem = await api('DELETE', `/cart/items/${lineId}`, { token: ctx.userToken });
  assert.equal(rem.body.data.items.length, 1);
});

test('Day 11: inquiry-only products cannot be added; guest cart merges', async () => {
  const formal = (await api('GET', '/products/rosewood-chiffon')).body.data.product;
  const blocked = await api('POST', '/cart/items', { token: ctx.userToken, body: { productId: formal._id, size: 'M' } });
  assert.equal(blocked.status, 400);

  const lawn = (await api('GET', '/products/rose-lawn')).body.data.product;
  const merged = await api('POST', '/cart/merge', {
    token: ctx.userToken,
    body: { items: [{ productId: lawn._id, size: 'S', quantity: 2 }, { productId: formal._id, size: 'M', quantity: 1 }] },
  });
  assert.equal(merged.status, 200);
  const names = merged.body.data.items.map((i) => i.name);
  assert.ok(names.includes('Rose Lawn'));
  assert.ok(!names.includes('Rosewood Chiffon')); // the inquiry-only line was skipped
});

// ============================ DAY 13 ========================================
const address = {
  fullName: 'Ayesha Khan', phone: '0300 1234567', email: 'ayesha@example.com',
  city: 'Lahore', address: 'House 12, Street 4, Gulberg III', postalCode: '54000',
};

test('Day 13: order validation rejects a bad Pakistani phone number', async () => {
  const { status } = await api('POST', '/orders', {
    token: ctx.userToken,
    body: { shippingAddress: { ...address, phone: '12345' }, paymentMethod: 'COD' },
  });
  assert.equal(status, 400);
});

test('Day 13: placing a COD order snapshots items, reduces stock and clears the cart', async () => {
  const before = (await api('GET', '/cart', { token: ctx.userToken })).body.data;
  assert.ok(before.items.length > 0);
  const firstId = before.items[0].productId;
  const stockBefore = (await api('GET', `/products/${firstId}`)).body.data.product.stock;

  const res = await api('POST', '/orders', {
    token: ctx.userToken,
    body: { shippingAddress: address, paymentMethod: 'COD', notes: 'Call before delivery' },
  });
  assert.equal(res.status, 201);
  const order = res.body.data.order;
  assert.match(order.orderNumber, /^HA-\d{6}-\d{4}$/);
  assert.equal(order.status, 'Pending');
  assert.equal(order.subtotal, before.subtotal);
  assert.equal(order.total, before.subtotal + order.shippingFee);
  assert.equal(order.items.length, before.items.length);
  ctx.orderId = order._id;

  const after = (await api('GET', '/cart', { token: ctx.userToken })).body.data;
  assert.equal(after.items.length, 0);
  const stockAfter = (await api('GET', `/products/${firstId}`)).body.data.product.stock;
  assert.equal(stockAfter, stockBefore - before.items[0].quantity);
});

test('Day 13: ordering with an empty cart fails', async () => {
  const { status } = await api('POST', '/orders', { token: ctx.userToken, body: { shippingAddress: address } });
  assert.equal(status, 400);
});

test('Day 13: my orders, order by id, and other users cannot read it', async () => {
  const mine = await api('GET', '/orders/mine', { token: ctx.userToken });
  assert.equal(mine.body.data.orders.length, 1);

  const one = await api('GET', `/orders/${ctx.orderId}`, { token: ctx.userToken });
  assert.equal(one.status, 200);

  const other = await api('POST', '/auth/signup', {
    body: { name: 'Other Person', email: 'other@example.com', password: 'Secret123' },
  });
  const forbidden = await api('GET', `/orders/${ctx.orderId}`, { token: other.body.data.token });
  assert.equal(forbidden.status, 404);

  const asAdmin = await api('GET', `/orders/${ctx.orderId}`, { token: ctx.adminToken });
  assert.equal(asAdmin.status, 200);
});

// ============================ DAY 17 ========================================
test('Day 17: admin stats are admin-only and report totals', async () => {
  const anon = await api('GET', '/admin/stats');
  assert.equal(anon.status, 401);
  const customer = await api('GET', '/admin/stats', { token: ctx.userToken });
  assert.equal(customer.status, 403);

  const { status, body } = await api('GET', '/admin/stats', { token: ctx.adminToken });
  assert.equal(status, 200);
  assert.equal(body.data.totalOrders, 1);
  assert.equal(body.data.totalProducts, 28);
  assert.ok(body.data.totalRevenue > 0);
  assert.ok(body.data.totalUsers >= 2);
  assert.equal(body.data.recentOrders.length, 1);
});

// ============================ DAY 16 ========================================
test('Day 16: full-text search matches words in names and descriptions', async () => {
  // "jacquard" appears in descriptions and fabric labels
  const { status, body } = await api('GET', '/products?q=jacquard&limit=48');
  assert.equal(status, 200);
  assert.ok(body.data.products.length >= 2);

  // a name search (first word of a product name)
  const byName = await api('GET', '/products?q=mustard');
  assert.equal(byName.body.data.products[0].name, 'Mustard Karandi');
});

test('Day 16: partial words and fabric names are found; unknown terms return nothing', async () => {
  const partial = await api('GET', '/products?q=scar');
  const names = partial.body.data.products.map((p) => p.name);
  assert.ok(names.includes('Scarlet Chiffon'));
  const partial2 = await api('GET', '/products?q=anti');
  assert.ok(partial2.body.data.products.some((p) => p.name === 'Antique Gold'));

  const fabric = await api('GET', '/products?q=velvet');
  assert.ok(fabric.body.data.products.some((p) => p.fabric === 'Velvet'));

  const none = await api('GET', '/products?q=xyzxyzxyz');
  assert.equal(none.body.data.products.length, 0);
  assert.equal(none.body.data.pagination.total, 0);
});

test('Day 16: search supports the same filters and sorting', async () => {
  const { body } = await api('GET', '/products?q=embroidery&maxPrice=15000&sort=price-asc&limit=48');
  const prices = body.data.products.map((p) => p.price);
  assert.ok(prices.every((p) => p <= 15000));
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b));

  const sized = await api('GET', '/products?q=shirt&size=XL&limit=48');
  assert.ok(sized.body.data.products.every((p) => p.sizes.includes('XL')));
});

test('Day 16: suggestions endpoint returns at most 6 light results', async () => {
  const { status, body } = await api('GET', '/products/suggestions?q=sil');
  assert.equal(status, 200);
  assert.ok(body.data.suggestions.length > 0 && body.data.suggestions.length <= 6);
  const first = body.data.suggestions[0];
  assert.ok(first.name && first.slug && first.image && first.price);

  const tooShort = await api('GET', '/products/suggestions?q=a');
  assert.deepEqual(tooShort.body.data.suggestions, []);
});

// Keep this LAST among auth tests: it deliberately exhausts the rate limit
test('Day 4: auth routes are rate limited (429 after too many attempts)', async () => {
  let hit429 = false;
  for (let i = 0; i < 60 && !hit429; i += 1) {
    const { status } = await api('POST', '/auth/login', { body: { email: 'x@example.com', password: 'nope' } });
    if (status === 429) hit429 = true;
  }
  assert.equal(hit429, true);
});
