// ---------------------------------------------------------------------------
// categoryController.js
//   GET    /api/categories        all categories (navigation order); ?counts=true adds productCount
//   GET    /api/categories/:slug  one category by slug
//   POST   /api/categories        create (admin, multipart: optional "image" file or "imageUrl")
//   PUT    /api/categories/:id    update (admin)
//   DELETE /api/categories/:id    delete (admin). Refused while products still use it, and
//                                 for the built-in "smart" categories (New Arrivals, Sale).
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { uploadBuffer } from '../config/cloudinary.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ order: 1, name: 1 });

  // ?counts=true -> attach how many products are assigned to each category
  if (req.query.counts === 'true') {
    const counts = await Product.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }]);
    const byId = new Map(counts.map((c) => [String(c._id), c.n]));
    // map: plain objects so we can add a field that is not in the schema
    const withCounts = categories.map((c) => ({ ...c.toObject(), productCount: byId.get(String(c._id)) || 0 }));
    return sendSuccess(res, { categories: withCounts });
  }
  return sendSuccess(res, { categories });
});

export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) throw new ApiError(404, 'Category not found');
  sendSuccess(res, { category });
});

// ----------------------------- Admin writes -------------------------------

// multipart/form-data sends strings: pick and convert only the fields we accept
const parseBody = (body) => {
  const data = {};
  if (body.name !== undefined) data.name = String(body.name).trim();
  if (body.description !== undefined) data.description = String(body.description).trim();
  if (body.order !== undefined && body.order !== '') data.order = Number(body.order);
  if (body.filter !== undefined) data.filter = body.filter;
  return data;
};

// An uploaded file wins; otherwise an image link; otherwise keep the current one
const resolveImage = async (req, current = '') => {
  if (req.file) return (await uploadBuffer(req.file.buffer, 'heaven-apparel/categories')).secure_url;
  const url = String(req.body.imageUrl || '').trim();
  if (url) {
    if (!/^(https?:\/\/|\/assets\/)/i.test(url)) throw new ApiError(400, 'Image link must start with https:// or /assets/');
    return url;
  }
  return current;
};

export const createCategory = asyncHandler(async (req, res) => {
  const data = parseBody(req.body);
  data.image = await resolveImage(req, '');
  if (!data.image) throw new ApiError(400, 'Add an image for the category (upload one or paste a link)');
  const category = await Category.create(data); // slug is generated from the name by the model
  sendSuccess(res, { category }, 'Category created', 201);
});

export const updateCategory = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Category not found');
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  Object.assign(category, parseBody(req.body)); // the slug is NOT changed, so existing links keep working
  category.image = await resolveImage(req, category.image);
  await category.save();
  sendSuccess(res, { category }, 'Category updated');
});

export const deleteCategory = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Category not found');
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  // "New Arrivals" and "Sale" collect products by rule and are part of the shop's structure
  if (category.filter !== 'none') {
    throw new ApiError(400, `"${category.name}" is a built-in category and cannot be deleted`);
  }
  const inUse = await Product.countDocuments({ category: category._id });
  if (inUse > 0) {
    throw new ApiError(
      409,
      `${inUse} product${inUse === 1 ? ' is' : 's are'} still in "${category.name}". Move or delete them first.`
    );
  }
  await category.deleteOne();
  sendSuccess(res, null, 'Category deleted');
});
