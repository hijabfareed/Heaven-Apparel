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
    // ?exactCategory=true (admin table) ignores the "smart" rules and matches only products assigned to it
    if (query.exactCategory === 'true') filter.category = cat._id;
    else if (cat.filter === 'newArrival') and.push({ $or: [{ category: cat._id }, { isNewArrival: true }] });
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
  const types = toArray(query.type);
  if (types.length) filter.type = { $in: types.map((t) => t.toLowerCase()) };
  if (query.featured === 'true') filter.isFeatured = true;
  if (query.newArrival === 'true') filter.isNewArrival = true;
  if (query.bestSeller === 'true') filter.isBestSeller = true;
  if (query.onSale === 'true') filter.oldPrice = { $gt: 0 };

  if (and.length) filter.$and = and;
  return filter;
};

// ---------------------------------------------------------------------------
// SEARCH (Day 16)
// Two strategies are combined so results feel natural while typing:
//   1. MongoDB full-text search ($text on the name+description text index):
//      understands whole words and word stems ("embroidered" ~ "embroidery"),
//      and ranks by relevance.
//   2. A case-insensitive "contains" match on name and fabric, so partial
//      words ("scar" -> Scarlet Chiffon) and fabric names ("silk") also match.
// Text matches come first (best score first), then the partial matches.
// ---------------------------------------------------------------------------
export const searchProductIds = async (rawQuery) => {
  const q = String(rawQuery || '').trim().slice(0, 60);
  if (q.length < 2) return [];

  const [textHits, partialHits] = await Promise.all([
    Product.find({ $text: { $search: q } }, { score: { $meta: 'textScore' } })
      .sort({ score: { $meta: 'textScore' } })
      .select('_id')
      .limit(200),
    Product.find({ $or: [{ name: new RegExp(escapeRegex(q), 'i') }, { fabric: new RegExp(escapeRegex(q), 'i') }] })
      .select('_id')
      .limit(200),
  ]);

  // Set keeps insertion order and removes duplicates (text hits first)
  const ordered = new Set([...textHits, ...partialHits].map((d) => String(d._id)));
  return [...ordered];
};

// Runs a filtered, sorted, paginated query and returns { products, pagination }
export const runProductQuery = async (query, extraFilter = {}, defaultSort = 'newest', extraSort = null) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 12, 1), 48);
  const empty = { products: [], pagination: { page, limit, total: 0, pages: 0 } };

  const base = await buildProductFilter(query);
  if (base === null) return empty;
  const filter = { ...base, ...extraFilter };

  // ---- optional search term ----
  let rank = null; // product id -> relevance position
  const hasSearch = typeof query.q === 'string' && query.q.trim().length > 0;
  if (hasSearch) {
    const ids = await searchProductIds(query.q);
    if (!ids.length) return empty;
    filter._id = { $in: ids };
    rank = new Map(ids.map((id, i) => [id, i]));
  }

  // Relevance ordering is the default for searches (unless another sort is chosen)
  const wantsRelevance = rank && (!query.sort || query.sort === 'relevance');
  if (wantsRelevance) {
    const all = await Product.find(filter).populate('category', 'name slug');
    // sort: by position in the relevance list; slice: the requested page
    all.sort((a, b) => rank.get(String(a._id)) - rank.get(String(b._id)));
    const total = all.length;
    return {
      products: all.slice((page - 1) * limit, page * limit),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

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

// GET /api/products/suggestions?q=scar  -> up to 6 lightweight results for the
// header search dropdown (just what the dropdown needs)
export const getSuggestions = asyncHandler(async (req, res) => {
  const ids = await searchProductIds(req.query.q);
  if (!ids.length) return sendSuccess(res, { suggestions: [] });

  const docs = await Product.find({ _id: { $in: ids.slice(0, 12) } })
    .populate('category', 'name slug')
    .select('name slug fabric price oldPrice images category');
  const order = new Map(ids.map((id, i) => [id, i]));
  // sort by relevance then take the first 6; map: keep only the fields the dropdown shows
  const suggestions = docs
    .sort((a, b) => order.get(String(a._id)) - order.get(String(b._id)))
    .slice(0, 6)
    .map((p) => ({
      _id: p._id, name: p.name, slug: p.slug, fabric: p.fabric, price: p.price, oldPrice: p.oldPrice,
      image: p.images[0], category: p.category?.name,
    }));
  return sendSuccess(res, { suggestions });
});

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

// A sale price only makes sense if the struck-through "old" price is higher
const assertSalePrice = (price, oldPrice) => {
  if (oldPrice != null && price != null && oldPrice <= price) {
    throw new ApiError(400, 'Old price must be higher than the current price');
  }
};

export const createProduct = asyncHandler(async (req, res) => {
  const data = parseBody(req.body);
  assertSalePrice(data.price, data.oldPrice);
  data.images = await collectImages(req, []);
  const product = await Product.create(data);
  sendSuccess(res, { product }, 'Product created', 201);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  Object.assign(product, parseBody(req.body));
  assertSalePrice(product.price, product.oldPrice);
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
