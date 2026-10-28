// ---------------------------------------------------------------------------
// seedRunner.js
// seedDatabase(): fills the database with categories, products and the admin
// user. It is a plain function so the CLI script (seed.js), the in-memory dev
// mode and the tests can all reuse it.
//   - Categories and products are wiped and re-created (safe to re-run).
//   - Customers and orders are NEVER touched.
//   - The admin is created from SEED_ADMIN_* in .env. An existing admin keeps its password.
//   - Refused in production: it wipes the catalogue.
// ---------------------------------------------------------------------------
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { config } from '../config/env.js';
import { categories, products } from './data.js';

export const seedDatabase = async ({ log = true } = {}) => {
  const say = (msg) => log && console.log(msg);
  if (config.nodeEnv === 'production') {
    throw new Error('The seed is disabled in production (it replaces the whole catalogue). Run it from a development environment.');
  }

  // 1) Categories
  await Category.deleteMany({});
  // `parent` is written as a slug in the seed data; it is linked in a second step, once every id exists
  const createdCategories = await Category.create(categories.map(({ parent, ...c }) => c));
  const idBySlug = Object.fromEntries(createdCategories.map((c) => [c.slug, c._id]));
  for (const c of categories.filter((x) => x.parent)) {
    await Category.updateOne({ slug: c.slug }, { parent: idBySlug[c.parent] });
  }
  say(`Seeded ${createdCategories.length} categories`);

  // 2) Products. createdAt is staggered so "Newest" sorting has a stable order.
  await Product.deleteMany({});
  const now = Date.now();
  // map: turns each raw seed row into a full product document
  const docs = products.map(({ text, ...p }, i) => ({
    ...p,
    description: text, // the seed rows keep their copy in `text`
    category: idBySlug[p.category],
    createdAt: new Date(now - i * 60 * 60 * 1000), // each product one hour older than the previous
  }));
  await Product.create(docs);
  await Product.syncIndexes(); // make sure the text index exists
  say(`Seeded ${docs.length} products`);

  // 3) Admin user (the model's pre-save hook hashes the password)
  const { name, email, password } = config.seedAdmin;
  let admin = await User.findOne({ email: email.toLowerCase() });
  if (admin) {
    // An existing admin keeps the password it already has; re-seeding must never reset it
    admin.name = name;
    admin.role = 'admin';
    admin.isSuperAdmin = true;
    await admin.save();
    say(`Super admin kept (password unchanged): ${email}`);
  } else {
    if (!password) throw new Error('Set SEED_ADMIN_PASSWORD in server/.env before seeding a new admin.');
    admin = new User({ name, email, password, role: 'admin', isSuperAdmin: true });
    await admin.save();
    say(`Super admin created: ${email}`);
  }

  return { categories: createdCategories.length, products: docs.length, adminEmail: email };
};
