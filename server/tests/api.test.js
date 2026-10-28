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
process.env.AUTH_RATE_LIMIT = '100'; // enough for the many login/reset calls below; the last test still hits it
process.env.SMTP_HOST = ''; // never send real mail from tests: emails are recorded in sentMessages instead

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
test('Day 6: seed created 8 categories (one a sub-category) and 46 products (at least 3 per category)', async () => {
  const cats = await api('GET', '/categories');
  assert.equal(cats.body.data.categories.length, 8);
  const slugs = cats.body.data.categories.map((c) => c.slug);
  ['winter-wear', 'winter-essentials'].forEach((s) => assert.ok(slugs.includes(s), s));

  const all = await api('GET', '/products?limit=48');
  assert.equal(all.body.data.pagination.total, 46);

  // every category has its own products assigned to it
  const Product = (await import('../models/Product.js')).default;
  const counts = await Product.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }]);
  assert.equal(counts.length, 8);
  assert.ok(counts.every((c) => c.n >= 3));
});

test('Catalogue: no photo is used twice and every photo file exists', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const cats = (await api('GET', '/categories')).body.data.categories;
  const prods = (await api('GET', '/products?limit=48')).body.data.products;
  const images = [...cats.map((c) => c.image), ...prods.flatMap((p) => p.images)];
  const dupes = images.filter((src, i) => images.indexOf(src) !== i);
  assert.deepEqual(dupes, []);
  const publicDir = path.resolve(import.meta.dirname, '..', '..', 'client', 'public');
  const missing = images.filter((src) => !fs.existsSync(path.join(publicDir, src)));
  assert.deepEqual(missing, []);
});

test('Catalogue: a product is in at most one home-page section (new arrival, featured, best seller, sale)', async () => {
  const prods = (await api('GET', '/products?limit=48')).body.data.products;
  const crowded = prods.filter(
    (p) => [p.isNewArrival, p.isFeatured, p.isBestSeller, p.oldPrice > 0].filter(Boolean).length > 1
  );
  assert.deepEqual(crowded.map((p) => p.name), []);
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
  assert.equal(body.data.pagination.pages, 10);
});

test('Day 7: the type filter returns only that kind of item (menu quick links)', async () => {
  const ponchos = await api('GET', '/products?type=poncho&limit=48');
  assert.equal(ponchos.body.data.products.length, 4);
  assert.ok(ponchos.body.data.products.every((p) => p.type === 'poncho'));

  const coatsAndCaps = await api('GET', '/products?type=coat,cap&limit=48');
  assert.equal(coatsAndCaps.body.data.products.length, 8);

  // combines with the category: only the shawls of Winter Wear
  const shawls = await api('GET', '/products?category=winter-wear&type=shawl&limit=48');
  assert.equal(shawls.body.data.products.length, 5);
  assert.ok(shawls.body.data.products.every((p) => p.category.slug === 'winter-wear'));

  const none = await api('GET', '/products?type=nothing');
  assert.equal(none.body.data.products.length, 0);
});

test('Prices: bridal (Formals and Wedding Formals) is 50k or more; every other product is 5k to 30k', async () => {
  const all = (await api('GET', '/products?limit=100')).body.data.products;
  const bridal = (p) => p.category.slug === 'formals' || p.collectionSlug === 'wedding-formals-26';
  const outside = all.filter((p) => !bridal(p) && (p.price < 5000 || p.price > 30000)).map((p) => p.name);
  assert.deepEqual(outside, []);
  const oldOutside = all.filter((p) => !bridal(p) && p.oldPrice && (p.oldPrice < 5000 || p.oldPrice > 30000)).map((p) => p.name);
  assert.deepEqual(oldOutside, []);
  const bridalBelow = all.filter((p) => bridal(p) && p.price < 50000).map((p) => p.name);
  assert.deepEqual(bridalBelow, []);
});

test('Day 7: smart categories include flagged products (sale, new arrivals)', async () => {
  const sale = await api('GET', '/products?category=sale&limit=48');
  assert.ok(sale.body.data.products.every((p) => p.oldPrice > p.price));
  const fresh = await api('GET', '/products?category=new-arrivals&limit=48');
  assert.ok(fresh.body.data.products.length >= 4);
});

test('Day 7: get product by slug and by id; 404 for unknown', async () => {
  const bySlug = await api('GET', '/products/butter-lawn');
  assert.equal(bySlug.status, 200);
  assert.equal(bySlug.body.data.product.name, 'Butter Lawn');
  const id = bySlug.body.data.product._id;

  const byId = await api('GET', `/products/${id}`);
  assert.equal(byId.body.data.product.slug, 'butter-lawn');

  const related = await api('GET', '/products/butter-lawn/related');
  assert.equal(related.body.data.products.length, 3);

  const missing = await api('GET', '/products/does-not-exist');
  assert.equal(missing.status, 404);
});

test('Day 7: formals over Rs. 90,000 are flagged inquiry-only', async () => {
  const { body } = await api('GET', '/products?category=formals');
  assert.ok(body.data.products.some((p) => p.isInquiryOnly));
  assert.ok(body.data.products.every((p) => p.isInquiryOnly === p.price > 90000));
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
  const karandi = (await api('GET', '/products/butter-lawn')).body.data.product;
  const khaddar = (await api('GET', '/products/sage-chiffon')).body.data.product;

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
  const formal = (await api('GET', '/products/crimson-silk')).body.data.product;
  const blocked = await api('POST', '/cart/items', { token: ctx.userToken, body: { productId: formal._id, size: 'M' } });
  assert.equal(blocked.status, 400);

  const lawn = (await api('GET', '/products/cherry-print-lawn')).body.data.product;
  const merged = await api('POST', '/cart/merge', {
    token: ctx.userToken,
    body: { items: [{ productId: lawn._id, size: 'S', quantity: 2 }, { productId: formal._id, size: 'M', quantity: 1 }] },
  });
  assert.equal(merged.status, 200);
  const names = merged.body.data.items.map((i) => i.name);
  assert.ok(names.includes('Cherry Print Lawn'));
  assert.ok(!names.includes('Crimson Silk')); // the inquiry-only line was skipped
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
  assert.equal(body.data.totalProducts, 46);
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
  const byName = await api('GET', '/products?q=butter');
  assert.equal(byName.body.data.products[0].name, 'Butter Lawn');
});

test('Day 16: partial words and fabric names are found; unknown terms return nothing', async () => {
  const partial = await api('GET', '/products?q=scar');
  const names = partial.body.data.products.map((p) => p.name);
  assert.ok(names.includes('Scarlet Chiffon'));
  const partial2 = await api('GET', '/products?q=mari');
  assert.ok(partial2.body.data.products.some((p) => p.name === 'Marigold Silk'));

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

// ============================ DAY 18 ========================================
// The admin form sends multipart/form-data (so it can carry image files).
const productForm = (fields) => {
  const form = new FormData();
  Object.entries(fields).forEach(([k, v]) => form.append(k, v));
  return form;
};
// Like api(), but for a FormData body (no JSON header, the runtime adds the boundary)
const apiForm = async (method, path, form, token) => {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  return { status: res.status, body: await res.json() };
};

test('Day 18: admin creates a product from a multipart form with category and image URLs', async () => {
  const cats = (await api('GET', '/categories')).body.data.categories;
  const winter = cats.find((c) => c.slug === 'winter-wear');
  const form = productForm({
    name: 'Admin Test Shawl', fabric: 'Wool Blend', description: 'Created by the admin product form test.',
    category: winter._id, collectionSlug: 'winter-warmth-26', price: '9900', oldPrice: '', stock: '12',
    sizes: 'Free Size', colors: 'Grey,Black', isFeatured: 'true', isNewArrival: 'false', isBestSeller: 'false',
    existingImages: '/assets/products/shawl-navy-print.jpg,/assets/products/shawl-ivory-motif.jpg',
  });
  const { status, body } = await apiForm('POST', '/products', form, ctx.adminToken);
  assert.equal(status, 201);
  const p = body.data.product;
  assert.equal(p.name, 'Admin Test Shawl');
  assert.equal(p.price, 9900);
  assert.equal(p.oldPrice, null);
  assert.equal(p.stock, 12);
  assert.equal(p.isFeatured, true);
  assert.equal(p.isNewArrival, false);
  assert.deepEqual(p.sizes, ['Free Size']);
  assert.deepEqual(p.colors, ['Grey', 'Black']);
  assert.equal(p.images.length, 2);
  assert.equal(p.collectionSlug, 'winter-warmth-26');
  ctx.adminProductId = p._id;

  // it now shows up in the category listing the admin table uses
  const listed = await api('GET', '/products?category=winter-wear&limit=48');
  assert.ok(listed.body.data.products.some((x) => x._id === p._id));
});

test('Day 18: admin edits a product: new category, sale price and removing an image', async () => {
  const cats = (await api('GET', '/categories')).body.data.categories;
  const sale = cats.find((c) => c.slug === 'sale');
  const form = productForm({
    price: '7500', oldPrice: '9900', stock: '0', category: sale._id,
    existingImages: '/assets/products/shawl-navy-print.jpg', // dropped the second image
  });
  const { status, body } = await apiForm('PUT', `/products/${ctx.adminProductId}`, form, ctx.adminToken);
  assert.equal(status, 200);
  const p = body.data.product;
  assert.equal(p.price, 7500);
  assert.equal(p.oldPrice, 9900);
  assert.equal(p.stock, 0);
  assert.equal(p.images.length, 1);
  assert.equal(String(p.category), sale._id);
  assert.equal(p.name, 'Admin Test Shawl'); // untouched fields stay as they were
});

test('Day 18: product form is validated (old price, price, category, missing images)', async () => {
  const cats = (await api('GET', '/categories')).body.data.categories;
  const base = {
    name: 'Bad Product', fabric: 'Cotton Lawn', description: 'Validation test description.',
    category: cats[1]._id, price: '5000', stock: '3', existingImages: '/assets/products/pret-pink-solid.jpg',
  };

  const badOld = await apiForm('POST', '/products', productForm({ ...base, oldPrice: '4000' }), ctx.adminToken);
  assert.equal(badOld.status, 400); // old price lower than price

  const badPrice = await apiForm('POST', '/products', productForm({ ...base, price: 'abc' }), ctx.adminToken);
  assert.equal(badPrice.status, 400);

  const badCategory = await apiForm('POST', '/products', productForm({ ...base, category: 'not-an-id' }), ctx.adminToken);
  assert.equal(badCategory.status, 400);

  const noImage = await apiForm('POST', '/products', productForm({ ...base, existingImages: '' }), ctx.adminToken);
  assert.equal(noImage.status, 400); // a product needs at least one image

  const asCustomer = await apiForm('POST', '/products', productForm(base), ctx.userToken);
  assert.equal(asCustomer.status, 403);
});

test('Day 18: the development fallback saves an upload into client/public/assets/uploads', async () => {
  const fs = await import('node:fs');
  const { saveLocally, localUploadsEnabled } = await import('../config/cloudinary.js');
  assert.equal(localUploadsEnabled, false); // tests (and production) never write to the client folder on their own
  // a 1x1 PNG
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  const saved = await saveLocally(png, 'heaven-apparel/categories');
  try {
    assert.match(saved.secure_url, /^\/assets\/uploads\/categories-\d+-[0-9a-f]{8}\.png$/);
    assert.ok(fs.existsSync(saved.localFile));
  } finally {
    fs.unlinkSync(saved.localFile);
  }
});

test('Day 18: uploading a file without Cloudinary keys gives a clear 503 message', async () => {
  const cats = (await api('GET', '/categories')).body.data.categories;
  const form = productForm({
    name: 'Upload Test', fabric: 'Cotton Lawn', description: 'Upload test description here.',
    category: cats[1]._id, price: '5000', stock: '3',
  });
  form.append('images', new Blob([Buffer.from('fake-image')], { type: 'image/png' }), 'photo.png');
  const { status, body } = await apiForm('POST', '/products', form, ctx.adminToken);
  assert.equal(status, 503);
  assert.match(body.message, /Cloudinary/i);

  const notImage = productForm({
    name: 'Upload Test', fabric: 'Cotton Lawn', description: 'Upload test description here.',
    category: cats[1]._id, price: '5000', stock: '3',
  });
  notImage.append('images', new Blob(['hello'], { type: 'text/plain' }), 'notes.txt');
  const bad = await apiForm('POST', '/products', notImage, ctx.adminToken);
  assert.equal(bad.status, 400); // only image files are accepted
});

test('Day 18: admin deletes the product', async () => {
  const del = await api('DELETE', `/products/${ctx.adminProductId}`, { token: ctx.adminToken });
  assert.equal(del.status, 200);
  const gone = await api('GET', `/products/${ctx.adminProductId}`);
  assert.equal(gone.status, 404);
  const total = (await api('GET', '/products?limit=1')).body.data.pagination.total;
  assert.equal(total, 46);
});

// ============================ DAY 19 ========================================
test('Day 19: admin order list is admin-only and returns orders with the customer', async () => {
  const anon = await api('GET', '/admin/orders');
  assert.equal(anon.status, 401);
  const customer = await api('GET', '/admin/orders', { token: ctx.userToken });
  assert.equal(customer.status, 403);

  const { status, body } = await api('GET', '/admin/orders', { token: ctx.adminToken });
  assert.equal(status, 200);
  assert.equal(body.data.pagination.total, 1);
  const o = body.data.orders[0];
  assert.equal(o._id, ctx.orderId);
  assert.equal(o.user.email, 'customer@example.com'); // populated customer
  assert.equal(o.status, 'Pending');
});

test('Day 19: admin order list filters by status and searches by number, name and phone', async () => {
  const pending = await api('GET', '/admin/orders?status=Pending', { token: ctx.adminToken });
  assert.equal(pending.body.data.orders.length, 1);
  const shipped = await api('GET', '/admin/orders?status=Shipped', { token: ctx.adminToken });
  assert.equal(shipped.body.data.orders.length, 0);

  const orderNumber = pending.body.data.orders[0].orderNumber;
  const byNumber = await api('GET', `/admin/orders?q=${orderNumber.slice(0, 9)}`, { token: ctx.adminToken });
  assert.equal(byNumber.body.data.orders.length, 1);
  const byName = await api('GET', '/admin/orders?q=ayesha', { token: ctx.adminToken });
  assert.equal(byName.body.data.orders.length, 1);
  const byPhone = await api('GET', '/admin/orders?q=0300', { token: ctx.adminToken });
  assert.equal(byPhone.body.data.orders.length, 1);
  const none = await api('GET', '/admin/orders?q=nobody-here', { token: ctx.adminToken });
  assert.equal(none.body.data.orders.length, 0);
  // special characters in the search are treated as plain text, not as a pattern
  const tricky = await api('GET', '/admin/orders?q=.*', { token: ctx.adminToken });
  assert.equal(tricky.status, 200);
  assert.equal(tricky.body.data.orders.length, 0);
});

test('Day 19: admin can open one order; unknown ids are 404', async () => {
  const { status, body } = await api('GET', `/admin/orders/${ctx.orderId}`, { token: ctx.adminToken });
  assert.equal(status, 200);
  assert.equal(body.data.order.shippingAddress.city, 'Lahore');
  assert.ok(body.data.order.items.length > 0);

  const missing = await api('GET', '/admin/orders/6acc00000000000000000000', { token: ctx.adminToken });
  assert.equal(missing.status, 404);
  const garbage = await api('GET', '/admin/orders/not-an-id', { token: ctx.adminToken });
  assert.equal(garbage.status, 404);
});

test('Day 19: status updates need admin, validate the value and are recorded in the timeline', async () => {
  const url = `/admin/orders/${ctx.orderId}/status`;

  const asCustomer = await api('PUT', url, { token: ctx.userToken, body: { status: 'Shipped' } });
  assert.equal(asCustomer.status, 403);
  const invalid = await api('PUT', url, { token: ctx.adminToken, body: { status: 'Teleported' } });
  assert.equal(invalid.status, 400);

  // Pending -> Processing -> Shipped
  const processing = await api('PUT', url, { token: ctx.adminToken, body: { status: 'Processing' } });
  assert.equal(processing.status, 200);
  const shipped = await api('PUT', url, { token: ctx.adminToken, body: { status: 'Shipped' } });
  assert.equal(shipped.body.data.order.status, 'Shipped');
  assert.deepEqual(
    shipped.body.data.order.statusHistory.map((h) => h.status),
    ['Pending', 'Processing', 'Shipped']
  );

  // the customer sees the new status on their own order page
  const mine = await api('GET', `/orders/${ctx.orderId}`, { token: ctx.userToken });
  assert.equal(mine.body.data.order.status, 'Shipped');
});

test('Emails: customer gets a mail when an order is confirmed, packed, shipped and delivered', async () => {
  const { sentMessages } = await import('../utils/mailer.js');
  const url = `/admin/orders/${ctx.orderId}/status`;
  const subjectsFor = (orderNumber) =>
    sentMessages.filter((m) => m.subject.includes(orderNumber)).map((m) => m.subject);
  const orderNumber = (await api('GET', `/orders/${ctx.orderId}`, { token: ctx.userToken })).body.data.order.orderNumber;

  // Placing the order sent the confirmation to the address typed at checkout
  const confirmed = sentMessages.find((m) => m.subject.includes(orderNumber));
  assert.equal(confirmed.to, 'ayesha@example.com');
  assert.match(confirmed.subject, /confirmed/);
  assert.match(confirmed.text, /Track your order/);

  // Confirmed + packed + shipped so far (the status test above moved it to Shipped)
  assert.equal(subjectsFor(orderNumber).length, 3);
  assert.match(subjectsFor(orderNumber)[1], /packed/);
  assert.match(subjectsFor(orderNumber)[2], /shipped/);

  await api('PUT', url, { token: ctx.adminToken, body: { status: 'Delivered' } });
  const all = subjectsFor(orderNumber);
  assert.equal(all.length, 4);
  assert.match(all[3], /delivered/);

  // Setting the same status again, or moving back, sends nothing
  await api('PUT', url, { token: ctx.adminToken, body: { status: 'Delivered' } });
  await api('PUT', url, { token: ctx.adminToken, body: { status: 'Processing' } });
  assert.equal(subjectsFor(orderNumber).length, 4);
});

test('Day 19: moving an order backwards removes the later steps; setting the same status changes nothing', async () => {
  const url = `/admin/orders/${ctx.orderId}/status`;

  const back = await api('PUT', url, { token: ctx.adminToken, body: { status: 'Processing' } });
  assert.equal(back.body.data.order.status, 'Processing');
  assert.deepEqual(back.body.data.order.statusHistory.map((h) => h.status), ['Pending', 'Processing']);

  const same = await api('PUT', url, { token: ctx.adminToken, body: { status: 'Processing' } });
  assert.equal(same.status, 200);
  assert.equal(same.body.data.order.statusHistory.length, 2);

  const delivered = await api('PUT', url, { token: ctx.adminToken, body: { status: 'Delivered' } });
  assert.equal(delivered.body.data.order.status, 'Delivered');
  // jumping from Processing straight to Delivered also records the skipped "Shipped" step
  assert.deepEqual(
    delivered.body.data.order.statusHistory.map((h) => h.status),
    ['Pending', 'Processing', 'Shipped', 'Delivered']
  );

  // the dashboard counts reflect the change
  const stats = await api('GET', '/admin/stats', { token: ctx.adminToken });
  assert.equal(stats.body.data.ordersByStatus.Delivered, 1);
});

// ============================ DAY 20 ========================================
test('Day 20: categories list can include how many products each one has', async () => {
  const { status, body } = await api('GET', '/categories?counts=true');
  assert.equal(status, 200);
  const cats = body.data.categories;
  assert.equal(cats.length, 8);
  assert.ok(cats.every((c) => c.productCount >= 3));
  assert.equal(cats.reduce((sum, c) => sum + c.productCount, 0), 46); // every product belongs to one category
});

test('Day 20: admin creates a category (image link), it gets a slug and shows in the public list', async () => {
  const form = productForm({
    name: 'Bridal Accessories', description: 'Jewellery and potlis to complete the look.', order: '12', filter: 'none',
    imageUrl: '/assets/products/formal-gold-embroidered.jpg',
  });
  const { status, body } = await apiForm('POST', '/categories', form, ctx.adminToken);
  assert.equal(status, 201);
  const c = body.data.category;
  assert.equal(c.slug, 'bridal-accessories');
  assert.equal(c.order, 12);
  assert.equal(c.image, '/assets/products/formal-gold-embroidered.jpg');
  ctx.newCategoryId = c._id;

  const bySlug = await api('GET', '/categories/bridal-accessories');
  assert.equal(bySlug.status, 200);
  const list = await api('GET', '/categories');
  assert.equal(list.body.data.categories.length, 9);
});

test('Day 20: category form is validated and protected', async () => {
  const ok = { name: 'Dupatta Edit', imageUrl: '/assets/products/pret-pink-solid.jpg' };

  const anon = await apiForm('POST', '/categories', productForm(ok));
  assert.equal(anon.status, 401);
  const customer = await apiForm('POST', '/categories', productForm(ok), ctx.userToken);
  assert.equal(customer.status, 403);

  const shortName = await apiForm('POST', '/categories', productForm({ ...ok, name: 'A' }), ctx.adminToken);
  assert.equal(shortName.status, 400);
  const noImage = await apiForm('POST', '/categories', productForm({ name: 'Dupatta Edit' }), ctx.adminToken);
  assert.equal(noImage.status, 400);
  const badLink = await apiForm('POST', '/categories', productForm({ ...ok, imageUrl: 'javascript:alert(1)' }), ctx.adminToken);
  assert.equal(badLink.status, 400);
  const badType = await apiForm('POST', '/categories', productForm({ ...ok, filter: 'everything' }), ctx.adminToken);
  assert.equal(badType.status, 400);
  const duplicate = await apiForm('POST', '/categories', productForm({ ...ok, name: 'Bridal Accessories' }), ctx.adminToken);
  assert.equal(duplicate.status, 409);
});

test('Day 20: admin edits a category; the slug stays the same so links keep working', async () => {
  const form = productForm({ name: 'Bridal Jewellery', description: 'Updated description.', order: '9' });
  const { status, body } = await apiForm('PUT', `/categories/${ctx.newCategoryId}`, form, ctx.adminToken);
  assert.equal(status, 200);
  assert.equal(body.data.category.name, 'Bridal Jewellery');
  assert.equal(body.data.category.slug, 'bridal-accessories'); // unchanged
  assert.equal(body.data.category.order, 9);
  assert.equal(body.data.category.image, '/assets/products/formal-gold-embroidered.jpg'); // image kept

  const stillThere = await api('GET', '/categories/bridal-accessories');
  assert.equal(stillThere.body.data.category.name, 'Bridal Jewellery');
});

test('Day 20: a category with products cannot be deleted; an empty one can; built-in ones cannot', async () => {
  // put one product into the new category
  const product = (await api('GET', '/products/lilac-chiffon')).body.data.product;
  const original = product.category._id;
  const move = await apiForm('PUT', `/products/${product._id}`, productForm({ category: ctx.newCategoryId }), ctx.adminToken);
  assert.equal(move.status, 200);

  const blocked = await api('DELETE', `/categories/${ctx.newCategoryId}`, { token: ctx.adminToken });
  assert.equal(blocked.status, 409);
  assert.match(blocked.body.message, /1 product/);

  // move it back, then deletion works
  await apiForm('PUT', `/products/${product._id}`, productForm({ category: original }), ctx.adminToken);
  const asCustomer = await api('DELETE', `/categories/${ctx.newCategoryId}`, { token: ctx.userToken });
  assert.equal(asCustomer.status, 403);
  const deleted = await api('DELETE', `/categories/${ctx.newCategoryId}`, { token: ctx.adminToken });
  assert.equal(deleted.status, 200);
  const gone = await api('GET', '/categories/bridal-accessories');
  assert.equal(gone.status, 404);

  // built-in "smart" categories are protected
  const sale = (await api('GET', '/categories/sale')).body.data.category;
  const protectedDelete = await api('DELETE', `/categories/${sale._id}`, { token: ctx.adminToken });
  assert.equal(protectedDelete.status, 400);
  assert.match(protectedDelete.body.message, /built-in/);
});

// ============================ SITE CONTENT (admin-editable text and images) ==================
test('Content: anyone can read it, and it starts empty (the website uses its built-in defaults)', async () => {
  const { status, body } = await api('GET', '/content');
  assert.equal(status, 200);
  assert.deepEqual(body.data.content, {});
});

test('Content: only admins can save a section; once saved it is public', async () => {
  const data = { title: 'Wedding season', points: ['One', 'Two'], items: [{ label: 'A', image: '/assets/banners/bridal-promo.jpg' }] };
  const anon = await api('PUT', '/content/promo', { body: { data } });
  assert.equal(anon.status, 401);
  const customer = await api('PUT', '/content/promo', { token: ctx.userToken, body: { data } });
  assert.equal(customer.status, 403);

  const saved = await api('PUT', '/content/promo', { token: ctx.adminToken, body: { data } });
  assert.equal(saved.status, 200);
  assert.deepEqual(saved.body.data.data, data);

  const read = await api('GET', '/content'); // no token needed
  assert.deepEqual(read.body.data.content.promo, data);
  assert.ok(read.body.data.updatedAt.promo);

  // saving again replaces the whole section
  const again = await api('PUT', '/content/promo', { token: ctx.adminToken, body: { data: { title: 'New title' } } });
  assert.equal(again.status, 200);
  assert.deepEqual((await api('GET', '/content')).body.data.content.promo, { title: 'New title' });
});

test('Content: harmful or oversized content is refused', async () => {
  const put = (data, key = 'promo') => api('PUT', `/content/${key}`, { token: ctx.adminToken, body: { data } });

  assert.equal((await api('PUT', '/content/promo', { token: ctx.adminToken, body: {} })).status, 400); // no data
  assert.equal((await put([1, 2])).status, 400); // data must be an object
  assert.equal((await put({ link: 'javascript:alert(1)' })).status, 400); // script links
  assert.equal((await put({ link: '  DATA:text/html;base64,AAAA' })).status, 400);
  assert.equal((await put({ text: 'x'.repeat(6001) })).status, 400); // one text too long
  assert.equal((await put({ list: Array.from({ length: 61 }, (_, i) => i) })).status, 400); // list too long
  assert.equal((await put({ a: { b: { c: { d: { e: { f: 1 } } } } } })).status, 400); // nested too deep
  assert.equal((await put({ 'bad field!': 'x' })).status, 400); // field names
  const proto = JSON.parse('{"__proto__": {"admin": true}}'); // an OWN property called __proto__
  assert.equal((await put(proto)).status, 400);
  assert.equal((await put({ ok: 'fine' }, 'bad key!')).status, 400); // section names
  // links that are fine
  assert.equal((await put({ a: '/category/sale', b: 'https://example.com', c: '#top', d: 'Offer: 10% off' })).status, 200);
});

test('Content: reset puts a section back to the defaults; images can be uploaded only by admins', async () => {
  const customer = await api('DELETE', '/content/promo', { token: ctx.userToken });
  assert.equal(customer.status, 403);
  const reset = await api('DELETE', '/content/promo', { token: ctx.adminToken });
  assert.equal(reset.status, 200);
  assert.equal((await api('GET', '/content')).body.data.content.promo, undefined);

  // uploads: protected, and a clear message when no Cloudinary keys are set (tests never write files)
  const form = () => {
    const f = new FormData();
    f.append('image', new Blob([Buffer.from('fake-image')], { type: 'image/png' }), 'photo.png');
    return f;
  };
  assert.equal((await apiForm('POST', '/content/upload', form())).status, 401);
  assert.equal((await apiForm('POST', '/content/upload', form(), ctx.userToken)).status, 403);
  const noKeys = await apiForm('POST', '/content/upload', form(), ctx.adminToken);
  assert.equal(noKeys.status, 503);
  assert.match(noKeys.body.message, /Cloudinary/i);
  const noFile = await apiForm('POST', '/content/upload', new FormData(), ctx.adminToken);
  assert.equal(noFile.status, 400);
});

test('Sub-categories: Winter Essentials sits under Winter Wear, with rules for parents', async () => {
  const cats = (await api('GET', '/categories')).body.data.categories;
  const winter = cats.find((c) => c.slug === 'winter-wear');
  const essentials = cats.find((c) => c.slug === 'winter-essentials');
  const unstitched = cats.find((c) => c.slug === 'unstitched');
  const sale = cats.find((c) => c.slug === 'sale');
  assert.equal(winter.parent, null);
  assert.equal(essentials.parent.slug, 'winter-wear');

  // the parent's page lists its sub-categories; a sub-category has none and names its parent
  const page = (await api('GET', '/categories/winter-wear')).body.data.category;
  assert.deepEqual(page.children.map((c) => c.slug), ['winter-essentials']);
  const sub = (await api('GET', '/categories/winter-essentials')).body.data.category;
  assert.equal(sub.parent.slug, 'winter-wear');
  assert.deepEqual(sub.children, []);

  // the rules: one level only, no built-in parents, valid ids, never your own parent
  const make = (extra) => productForm({ name: 'Test Sub', imageUrl: '/assets/categories/sale.jpg', ...extra });
  const subOfSub = await apiForm('POST', '/categories', make({ parent: essentials._id }), ctx.adminToken);
  assert.equal(subOfSub.status, 400);
  const underSale = await apiForm('POST', '/categories', make({ parent: sale._id }), ctx.adminToken);
  assert.equal(underSale.status, 400);
  const badId = await apiForm('POST', '/categories', make({ parent: 'nope' }), ctx.adminToken);
  assert.equal(badId.status, 400);

  const made = await apiForm('POST', '/categories', make({ parent: winter._id }), ctx.adminToken);
  assert.equal(made.status, 201);
  const created = made.body.data.category;
  assert.equal(String(created.parent), winter._id);

  const ownParent = await apiForm('PUT', `/categories/${created._id}`, productForm({ parent: created._id }), ctx.adminToken);
  assert.equal(ownParent.status, 400);
  // a parent that has sub-categories cannot be deleted or turned into a sub-category
  const deleteParent = await api('DELETE', `/categories/${winter._id}`, { token: ctx.adminToken });
  assert.equal(deleteParent.status, 409);
  assert.match(deleteParent.body.message, /sub-categor/);
  const parentBecomesSub = await apiForm('PUT', `/categories/${winter._id}`, productForm({ parent: unstitched._id }), ctx.adminToken);
  assert.equal(parentBecomesSub.status, 400);

  // moving a sub-category back to the top level works (empty parent), then it can be deleted
  const topLevel = await apiForm('PUT', `/categories/${created._id}`, productForm({ parent: '' }), ctx.adminToken);
  assert.equal(topLevel.status, 200);
  assert.equal(topLevel.body.data.category.parent, null);
  const removed = await api('DELETE', `/categories/${created._id}`, { token: ctx.adminToken });
  assert.equal(removed.status, 200);
});

test('Day 20: the seeded admin is a super admin and can list admin accounts', async () => {
  const me = await api('GET', '/auth/me', { token: ctx.adminToken });
  assert.equal(me.body.data.user.isSuperAdmin, true);

  const anon = await api('GET', '/admin/admins');
  assert.equal(anon.status, 401);
  const customer = await api('GET', '/admin/admins', { token: ctx.userToken });
  assert.equal(customer.status, 403);

  const { status, body } = await api('GET', '/admin/admins', { token: ctx.adminToken });
  assert.equal(status, 200);
  assert.equal(body.data.admins.length, 1);
  assert.equal(body.data.admins[0].isSuperAdmin, true);
  assert.equal(body.data.admins[0].password, undefined); // never returned
});

test('Day 20: super admin creates a normal admin; that admin works but cannot manage admins', async () => {
  const payload = { name: 'Second Admin', email: 'second.admin@example.com', password: 'Secret123' };

  const weak = await api('POST', '/admin/admins', { token: ctx.adminToken, body: { ...payload, password: 'short' } });
  assert.equal(weak.status, 400);
  const dup = await api('POST', '/admin/admins', { token: ctx.adminToken, body: { ...payload, email: 'customer@example.com' } });
  assert.equal(dup.status, 409);
  const asCustomer = await api('POST', '/admin/admins', { token: ctx.userToken, body: payload });
  assert.equal(asCustomer.status, 403);

  const created = await api('POST', '/admin/admins', { token: ctx.adminToken, body: payload });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.admin.role, 'admin');
  assert.equal(created.body.data.admin.isSuperAdmin, false);
  assert.equal(created.body.data.admin.password, undefined);
  ctx.secondAdminId = created.body.data.admin._id;

  // the new admin can log in and use the admin API ...
  const login = await api('POST', '/auth/login', { body: { email: payload.email, password: payload.password } });
  assert.equal(login.status, 200);
  ctx.secondAdminToken = login.body.data.token;
  const stats = await api('GET', '/admin/stats', { token: ctx.secondAdminToken });
  assert.equal(stats.status, 200);

  // ... but is not allowed to list, create or remove admins
  const list = await api('GET', '/admin/admins', { token: ctx.secondAdminToken });
  assert.equal(list.status, 403);
  const create = await api('POST', '/admin/admins', { token: ctx.secondAdminToken, body: { ...payload, email: 'third@example.com' } });
  assert.equal(create.status, 403);
});

test('Day 20: removing admin access works, but not for yourself', async () => {
  const me = (await api('GET', '/auth/me', { token: ctx.adminToken })).body.data.user;
  const self = await api('DELETE', `/admin/admins/${me._id}`, { token: ctx.adminToken });
  assert.equal(self.status, 400);

  const notAdmin = await api('DELETE', '/admin/admins/6acc00000000000000000000', { token: ctx.adminToken });
  assert.equal(notAdmin.status, 404);

  const removed = await api('DELETE', `/admin/admins/${ctx.secondAdminId}`, { token: ctx.adminToken });
  assert.equal(removed.status, 200);

  // their old token no longer opens the admin API (the role is read from the database each time)
  const stats = await api('GET', '/admin/stats', { token: ctx.secondAdminToken });
  assert.equal(stats.status, 403);
  const list = await api('GET', '/admin/admins', { token: ctx.adminToken });
  assert.equal(list.body.data.admins.length, 1);
});

// ====================== PASSWORD CHANGE / RESET (admin) =====================
// A throw-away admin is used here so the shared test tokens (ctx.userToken, ctx.adminToken) stay valid.
// ============================ DAY 21 ========================================
test('Day 21: wishlist requires login', async () => {
  const { status } = await api('GET', '/wishlist');
  assert.equal(status, 401);
});

test('Day 21: save, remove and list wishlist products (no duplicates, unknown products refused)', async () => {
  const lawn = (await api('GET', '/products/butter-lawn')).body.data.product;
  const chiffon = (await api('GET', '/products/sage-chiffon')).body.data.product;

  const empty = await api('GET', '/wishlist', { token: ctx.userToken });
  assert.deepEqual(empty.body.data.productIds, []);

  const saved = await api('POST', '/wishlist/items', { token: ctx.userToken, body: { productId: lawn._id } });
  assert.equal(saved.status, 200);
  assert.deepEqual(saved.body.data.productIds, [lawn._id]);

  // saving the same product twice keeps one copy
  const again = await api('POST', '/wishlist/items', { token: ctx.userToken, body: { productId: lawn._id } });
  assert.deepEqual(again.body.data.productIds, [lawn._id]);

  await api('POST', '/wishlist/items', { token: ctx.userToken, body: { productId: chiffon._id } });
  const list = await api('GET', '/wishlist', { token: ctx.userToken });
  assert.deepEqual(list.body.data.productIds, [lawn._id, chiffon._id]);

  const badId = await api('POST', '/wishlist/items', { token: ctx.userToken, body: { productId: 'nope' } });
  assert.equal(badId.status, 400);
  const unknown = await api('POST', '/wishlist/items', {
    token: ctx.userToken, body: { productId: '64b000000000000000000000' },
  });
  assert.equal(unknown.status, 404);

  const removed = await api('DELETE', `/wishlist/items/${lawn._id}`, { token: ctx.userToken });
  assert.deepEqual(removed.body.data.productIds, [chiffon._id]);
  // removing something that is not saved is fine
  const removedAgain = await api('DELETE', `/wishlist/items/${lawn._id}`, { token: ctx.userToken });
  assert.equal(removedAgain.status, 200);
  const badRemove = await api('DELETE', '/wishlist/items/nope', { token: ctx.userToken });
  assert.equal(badRemove.status, 404);
});

test('Day 21: a guest wishlist merges at login: duplicates and unknown ids are ignored', async () => {
  const lawn = (await api('GET', '/products/butter-lawn')).body.data.product;
  const khaddar = (await api('GET', '/products/teal-khaddar')).body.data.product;

  const merged = await api('POST', '/wishlist/merge', {
    token: ctx.userToken,
    body: { productIds: [lawn._id, khaddar._id, '64b000000000000000000000', khaddar._id] },
  });
  assert.equal(merged.status, 200);
  const ids = merged.body.data.productIds;
  assert.equal(ids.length, 3); // chiffon from before, plus lawn (already there) and khaddar once
  assert.ok(ids.includes(khaddar._id));
  assert.ok(!ids.includes('64b000000000000000000000'));

  const invalid = await api('POST', '/wishlist/merge', { token: ctx.userToken, body: { productIds: 'lawn' } });
  assert.equal(invalid.status, 400);
});

// ============================ DAY 22 ========================================
test('Reviews: anyone can read a product\'s reviews; writing one needs a customer login', async () => {
  const before = await api('GET', '/products/butter-lawn/reviews');
  assert.equal(before.status, 200);
  assert.equal(before.body.data.summary.count, 0);

  const anon = await api('POST', '/products/butter-lawn/reviews', { body: { rating: 5, comment: 'Lovely fabric, very soft' } });
  assert.equal(anon.status, 401);
  const badRating = await api('POST', '/products/butter-lawn/reviews', { token: ctx.userToken, body: { rating: 6, comment: 'Lovely fabric, very soft' } });
  assert.equal(badRating.status, 400);
  const short = await api('POST', '/products/butter-lawn/reviews', { token: ctx.userToken, body: { rating: 5, comment: 'Nice' } });
  assert.equal(short.status, 400);
  const asAdmin = await api('POST', '/products/butter-lawn/reviews', { token: ctx.adminToken, body: { rating: 5, comment: 'Lovely fabric, very soft' } });
  assert.equal(asAdmin.status, 403);
  const missing = await api('GET', '/products/no-such-product/reviews');
  assert.equal(missing.status, 404);
});

test('Reviews: a customer reviews once, the summary updates, and an admin can remove it', async () => {
  const first = await api('POST', '/products/butter-lawn/reviews', {
    token: ctx.userToken, body: { rating: 4, title: 'Lovely', comment: 'The lawn is soft and the print is sharp.' },
  });
  assert.equal(first.status, 201);
  assert.equal(first.body.data.review.author, 'Test C.'); // shown as first name and initial only
  assert.equal(first.body.data.summary.average, 4);
  assert.equal(first.body.data.summary.count, 1);

  const again = await api('POST', '/products/butter-lawn/reviews', {
    token: ctx.userToken, body: { rating: 5, comment: 'Changed my mind, still lovely.' },
  });
  assert.equal(again.status, 409);

  const list = await api('GET', '/products/butter-lawn/reviews');
  assert.equal(list.body.data.reviews.length, 1);
  assert.equal(list.body.data.summary.distribution[4], 1);

  const reviewId = first.body.data.review._id;
  const asCustomer = await api('DELETE', `/admin/reviews/${reviewId}`, { token: ctx.userToken });
  assert.equal(asCustomer.status, 403);
  const removed = await api('DELETE', `/admin/reviews/${reviewId}`, { token: ctx.adminToken });
  assert.equal(removed.status, 200);
  assert.equal(removed.body.data.summary.count, 0);
});

test('Customers: admins see shoppers with their order counts; customers cannot; admin accounts are not listed', async () => {
  const asCustomer = await api('GET', '/admin/customers', { token: ctx.userToken });
  assert.equal(asCustomer.status, 403);
  const res = await api('GET', '/admin/customers', { token: ctx.adminToken });
  assert.equal(res.status, 200);
  const me = res.body.data.customers.find((c) => c.email === 'customer@example.com');
  assert.ok(me);
  assert.ok(me.orderCount >= 1);
  assert.ok(me.totalSpent > 0);
  assert.ok(!res.body.data.customers.some((c) => c.email === PW.email));
});

const PW = { name: 'Password Test Admin', email: 'pw.admin@example.com', password: 'Original123' };

test('Password: change-password needs the current password and signs out older sessions', async () => {
  const created = await api('POST', '/admin/admins', { token: ctx.adminToken, body: PW });
  assert.equal(created.status, 201);
  ctx.pwAdminId = created.body.data.admin._id;
  const login = await api('POST', '/auth/login', { body: { email: PW.email, password: PW.password } });
  const oldToken = login.body.data.token;

  const anon = await api('PUT', '/auth/change-password', { body: { currentPassword: PW.password, newPassword: 'Another123' } });
  assert.equal(anon.status, 401);
  const wrong = await api('PUT', '/auth/change-password', { token: oldToken, body: { currentPassword: 'WrongPass1', newPassword: 'Another123' } });
  assert.equal(wrong.status, 400);
  const weak = await api('PUT', '/auth/change-password', { token: oldToken, body: { currentPassword: PW.password, newPassword: 'short' } });
  assert.equal(weak.status, 400);
  const same = await api('PUT', '/auth/change-password', { token: oldToken, body: { currentPassword: PW.password, newPassword: PW.password } });
  assert.equal(same.status, 400);

  // wait one second so the new token's "issued at" can be told apart from the old one
  await new Promise((r) => setTimeout(r, 1100));
  const ok = await api('PUT', '/auth/change-password', { token: oldToken, body: { currentPassword: PW.password, newPassword: 'Another123' } });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.data.user.password, undefined);
  assert.ok(ok.body.data.token);

  const oldSession = await api('GET', '/auth/me', { token: oldToken });
  assert.equal(oldSession.status, 401); // signed out everywhere else
  const newSession = await api('GET', '/auth/me', { token: ok.body.data.token });
  assert.equal(newSession.status, 200);

  const oldLogin = await api('POST', '/auth/login', { body: { email: PW.email, password: PW.password } });
  assert.equal(oldLogin.status, 401);
  const newLogin = await api('POST', '/auth/login', { body: { email: PW.email, password: 'Another123' } });
  assert.equal(newLogin.status, 200);
  ctx.pwCurrent = 'Another123';
});

test('Password: forgot-password never reveals which emails exist; customers and admins get their own reset page', async () => {
  const { sentMessages } = await import('../utils/mailer.js');
  const before = sentMessages.length;

  const unknown = await api('POST', '/auth/forgot-password', { body: { email: 'nobody@example.com' } });
  const customer = await api('POST', '/auth/forgot-password', { body: { email: 'customer@example.com' } });
  const admin = await api('POST', '/auth/forgot-password', { body: { email: PW.email } });
  assert.equal(unknown.status, 200);
  assert.equal(customer.status, 200);
  assert.equal(admin.status, 200);
  // identical answer for all three
  assert.equal(unknown.body.message, admin.body.message);
  assert.equal(customer.body.message, admin.body.message);
  // only the two real accounts got a (development) email, nothing for the unknown address
  assert.equal(sentMessages.length, before + 2);
  const [customerMail, adminMail] = sentMessages.slice(before);
  assert.equal(customerMail.to, 'customer@example.com');
  assert.match(customerMail.link, /\/reset-password\/[a-f0-9]{64}$/);
  assert.doesNotMatch(customerMail.link, /\/admin\//);
  assert.equal(adminMail.to, PW.email);
  assert.match(adminMail.link, /\/admin\/reset-password\/[a-f0-9]{64}$/);

  const badEmail = await api('POST', '/auth/forgot-password', { body: { email: 'not-an-email' } });
  assert.equal(badEmail.status, 400);
});

test('Password: the emailed link sets a new password once and signs out old sessions', async () => {
  const { sentMessages } = await import('../utils/mailer.js');
  const token = sentMessages[sentMessages.length - 1].link.split('/').pop();

  const badToken = await api('POST', '/auth/reset-password', { body: { token: 'f'.repeat(64), password: 'Fresh12345' } });
  assert.equal(badToken.status, 400);
  const weak = await api('POST', '/auth/reset-password', { body: { token, password: 'short' } });
  assert.equal(weak.status, 400);

  const sessionBefore = (await api('POST', '/auth/login', { body: { email: PW.email, password: ctx.pwCurrent } })).body.data.token;
  await new Promise((r) => setTimeout(r, 1100));
  const ok = await api('POST', '/auth/reset-password', { body: { token, password: 'Fresh12345' } });
  assert.equal(ok.status, 200);

  const reuse = await api('POST', '/auth/reset-password', { body: { token, password: 'Another12345' } });
  assert.equal(reuse.status, 400); // single use

  assert.equal((await api('GET', '/auth/me', { token: sessionBefore })).status, 401);
  assert.equal((await api('POST', '/auth/login', { body: { email: PW.email, password: ctx.pwCurrent } })).status, 401);
  const login = await api('POST', '/auth/login', { body: { email: PW.email, password: 'Fresh12345' } });
  assert.equal(login.status, 200);
  ctx.pwCurrent = 'Fresh12345';
});

test('Password: a customer resets the password from their emailed link and signs in with the new one', async () => {
  const { sentMessages } = await import('../utils/mailer.js');
  const mail = [...sentMessages].reverse().find((m) => m.to === 'customer@example.com');
  const token = mail.link.split('/').pop();

  const ok = await api('POST', '/auth/reset-password', { body: { token, password: 'Customer12345' } });
  assert.equal(ok.status, 200);
  const login = await api('POST', '/auth/login', { body: { email: 'customer@example.com', password: 'Customer12345' } });
  assert.equal(login.status, 200);
  ctx.userToken = login.body.data.token; // the reset signed the old session out
  const reuse = await api('POST', '/auth/reset-password', { body: { token, password: 'Another12345' } });
  assert.equal(reuse.status, 400);
});

test('Password: an expired reset link is refused', async () => {
  const { sentMessages } = await import('../utils/mailer.js');
  await api('POST', '/auth/forgot-password', { body: { email: PW.email } });
  const token = sentMessages[sentMessages.length - 1].link.split('/').pop();

  // pretend 31 minutes passed
  const { default: User } = await import('../models/User.js');
  await User.updateOne({ email: PW.email }, { resetPasswordExpires: new Date(Date.now() - 60 * 1000) });

  const expired = await api('POST', '/auth/reset-password', { body: { token, password: 'Another12345' } });
  assert.equal(expired.status, 400);
  assert.match(expired.body.message, /expired|invalid/i);
});

test('Password: a super admin can set a temporary password for another admin', async () => {
  const url = `/admin/admins/${ctx.pwAdminId}/reset-password`;

  const asCustomer = await api('POST', url, { token: ctx.userToken, body: { password: 'Temporary123' } });
  assert.equal(asCustomer.status, 403);
  const login = await api('POST', '/auth/login', { body: { email: PW.email, password: ctx.pwCurrent } });
  const asNormalAdmin = await api('POST', url, { token: login.body.data.token, body: { password: 'Temporary123' } });
  assert.equal(asNormalAdmin.status, 403); // not a super admin

  const weak = await api('POST', url, { token: ctx.adminToken, body: { password: 'short' } });
  assert.equal(weak.status, 400);
  const unknown = await api('POST', '/admin/admins/6acc00000000000000000000/reset-password', { token: ctx.adminToken, body: { password: 'Temporary123' } });
  assert.equal(unknown.status, 404);
  const me = (await api('GET', '/auth/me', { token: ctx.adminToken })).body.data.user;
  const self = await api('POST', `/admin/admins/${me._id}/reset-password`, { token: ctx.adminToken, body: { password: 'Temporary123' } });
  assert.equal(self.status, 400);

  await new Promise((r) => setTimeout(r, 1100));
  const ok = await api('POST', url, { token: ctx.adminToken, body: { password: 'Temporary123' } });
  assert.equal(ok.status, 200);
  assert.equal((await api('GET', '/auth/me', { token: login.body.data.token })).status, 401); // their session ended
  assert.equal((await api('POST', '/auth/login', { body: { email: PW.email, password: ctx.pwCurrent } })).status, 401);
  assert.equal((await api('POST', '/auth/login', { body: { email: PW.email, password: 'Temporary123' } })).status, 200);

  // tidy up so later tests (admin count) are not affected
  await api('DELETE', `/admin/admins/${ctx.pwAdminId}`, { token: ctx.adminToken });
});

// Keep this LAST among auth tests: it deliberately exhausts the rate limit
test('Day 4: auth routes are rate limited (429 after too many attempts)', async () => {
  let hit429 = false;
  for (let i = 0; i < 200 && !hit429; i += 1) {
    const { status } = await api('POST', '/auth/login', { body: { email: 'x@example.com', password: 'nope' } });
    if (status === 429) hit429 = true;
  }
  assert.equal(hit429, true);
});
