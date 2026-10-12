// ---------------------------------------------------------------------------
// productController.js
//   GET    /api/products              list with filters, sort, pagination
//   GET    /api/products/:idOrSlug    one product (by Mongo id or slug)
//   GET    /api/products/:idOrSlug/related   same-category suggestions
//   POST   /api/products              create (admin, multipart with images)
//   PUT    /api/products/:id          update (admin)
//   DELETE /api/products/:id          delete (admin)
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { uploadBuffer } from '../config/cloudinary.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';

// Query-string value -> array. Accepts "S,M" or ?size=S&size=M
const toArray = (v) =>
  (Array.isArray(v) ? v : String(v ?? '').split(','))
    .map((s) => s.trim())
    .filter(Boolean);

// Escape user text before using it inside a RegExp (prevents regex injection)
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Sort option names the client may send -> Mongo sort objects
const SORTS = {
  newest: { createdAt: -1 },
  'price-asc': { price: 1, createdAt: -1 },
  'price-desc': { price: -1, createdAt: -1 },
  popular: { isBestSeller: -1, createdAt: -1 },
};

// Turn req.query into a Mongo filter object. Shared by the product list and
// the search endpoints so both support exactly the same filters.
export const buildProductFilter = async (query) => {
  const filter = {};
  const and = [];

  // ---- category (slug or id). "Smart" categories also match flagged products ----
  if (query.category) {
    const cat = mongoose.isValidObjectId(query.category)
      ? await Category.findById(query.category)
      : await Category.findOne({ slug: String(query.category) });
    if (!cat) return null; // unknown category -> empty result
    if (cat.filter === 'newArrival') and.push({ $or: [{ category: cat._id }, { isNewArrival: true }] });
    else if (cat.filter === 'sale') and.push({ $or: [{ category: cat._id }, { oldPrice: { $gt: 0 } }] });
    else filter.category = cat._id;
  }

  if (query.collection) filter.collectionSlug = String(query.collection);

  const sizes = toArray(query.size);
  if (sizes.length) filter.sizes = { $in: sizes };

  const colors = toArray(query.color);
  if (colors.length) {
    // case-insensitive exact match for each colour name
    filter.colors = { $in: colors.map((c) => new RegExp(`^${escapeRegex(c)}$`, 'i')) };
  }

  const min = Number(query.minPrice);
  const max = Number(query.maxPrice);
  if (Number.isFinite(min) || Number.isFinite(max)) {
    filter.price = {};
    if (query.minPrice !== undefined && query.minPrice !== '' && Number.isFinite(min)) filter.price.$gte = min;
    if (query.maxPrice !== undefined && query.maxPrice !== '' && Number.isFinite(max)) filter.price.$lte = max;
    if (!Object.keys(filter.price).length) delete filter.price;
  }

  // Home-page section flags
  if (query.featured === 'true') filter.isFeatured = true;
  if (query.newArrival === 'true') filter.isNewArrival = true;
  if (query.bestSeller === 'true') filter.isBestSeller = true;
  if (query.onSale === 'true') filter.oldPrice = { $gt: 0 };

  if (and.length) filter.$and = and;
  return filter;
};

// Runs a filtered, sorted, paginated query and returns { products, pagination }
export const runProductQuery = async (query, extraFilter = {}, defaultSort = 'newest', extraSort = null) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 12, 1), 48);

  const base = await buildProductFilter(query);
  if (base === null) return { products: [], pagination: { page, limit, total: 0, pages: 0 } };
  const filter = { ...base, ...extraFilter };

  const sort = extraSort || SORTS[query.sort] || SORTS[defaultSort];
  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return { products, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
};

export const getProducts = asyncHandler(async (req, res) => {
  const result = await runProductQuery(req.query);
  sendSuccess(res, result);
});

// Finds by ObjectId when the param looks like one, otherwise by slug
const findByIdOrSlug = (idOrSlug) =>
  mongoose.isValidObjectId(idOrSlug) ? Product.findById(idOrSlug) : Product.findOne({ slug: idOrSlug });

export const getProduct = asyncHandler(async (req, res) => {
  const product = await findByIdOrSlug(req.params.idOrSlug).populate('category', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found');
  sendSuccess(res, { product });
});

export const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await findByIdOrSlug(req.params.idOrSlug);
  if (!product) throw new ApiError(404, 'Product not found');
  const related = await Product.find({ category: product.category, _id: { $ne: product._id } })
    .populate('category', 'name slug')
    .sort({ isBestSeller: -1, createdAt: -1 })
    .limit(4);
  sendSuccess(res, { products: related });
});

// ----------------------------- Admin writes -------------------------------

// multipart/form-data sends everything as strings: convert fields to real types
const parseBody = (body) => {
  const data = {};
  const text = ['name', 'fabric', 'description', 'category', 'collectionSlug'];
  text.forEach((k) => {
    if (body[k] !== undefined) data[k] = String(body[k]).trim();
  });
  ['price', 'oldPrice', 'stock'].forEach((k) => {
    if (body[k] !== undefined) data[k] = body[k] === '' || body[k] === 'null' ? null : Number(body[k]);
  });
  ['isFeatured', 'isNewArrival', 'isBestSeller'].forEach((k) => {
    if (body[k] !== undefined) data[k] = body[k] === true || body[k] === 'true';
  });
  ['sizes', 'colors'].forEach((k) => {
    if (body[k] !== undefined) data[k] = toArray(body[k]);
  });
  return data;
};

// Uploads any attached files and merges them with image URLs already known
const collectImages = async (req, existing = []) => {
  const kept = listOrFallback(req.body.existingImages ?? req.body.images, existing);
  const uploaded = [];
  for (const file of req.files || []) {
    const result = await uploadBuffer(file.buffer); // eslint-disable-line no-await-in-loop
    uploaded.push(result.secure_url);
  }
  return [...kept, ...uploaded];
};
const listOrFallback = (value, fallback) => (value === undefined ? fallback : toArray(value));

export const createProduct = asyncHandler(async (req, res) => {
  const data = parseBody(req.body);
  data.images = await collectImages(req, []);
  const product = await Product.create(data);
  sendSuccess(res, { product }, 'Product created', 201);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  Object.assign(product, parseBody(req.body));
  if (req.files?.length || req.body.existingImages !== undefined) {
    product.images = await collectImages(req, product.images);
  }
  await product.save();
  sendSuccess(res, { product }, 'Product updated');
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  sendSuccess(res, null, 'Product deleted');
});
