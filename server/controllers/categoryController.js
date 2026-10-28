// ---------------------------------------------------------------------------
// categoryController.js
//   GET    /api/categories        all categories (navigation order); each has `parent` (null or
//                                 {_id, name, slug}); ?counts=true adds productCount
//   GET    /api/categories/:slug  one category by slug, with its sub-categories in `children`
//   POST   /api/categories        create (admin, multipart: optional "image" file or "imageUrl",
//                                 optional "parent" = id of a top-level category)
//   PUT    /api/categories/:id    update (admin)
//   DELETE /api/categories/:id    delete (admin). Refused while products or sub-categories still
//                                 use it, and for the built-in "smart" categories (New Arrivals, Sale).
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { uploadBuffer } from '../config/cloudinary.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ order: 1, name: 1 }).populate('parent', 'name slug');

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
  const category = await Category.findOne({ slug: req.params.slug }).populate('parent', 'name slug');
  if (!category) throw new ApiError(404, 'Category not found');
  // sub-categories of this one (for the links shown on its page)
  const children = await Category.find({ parent: category._id }).sort({ order: 1, name: 1 }).select('name slug image description');
  sendSuccess(res, { category: { ...category.toObject(), children } });
});

// ----------------------------- Admin writes -------------------------------

// multipart/form-data sends strings: pick and convert only the fields we accept
const parseBody = (body) => {
  const data = {};
  if (body.name !== undefined) data.name = String(body.name).trim();
  if (body.description !== undefined) data.description = String(body.description).trim();
  if (body.order !== undefined && body.order !== '') data.order = Number(body.order);
  if (body.filter !== undefined) data.filter = body.filter;
  // an empty value means "top-level category"; anything else is checked in checkParent()
  if (body.parent !== undefined) data.parent = body.parent === '' || body.parent === 'null' ? null : body.parent;
  return data;
};

// A parent must be an existing TOP-LEVEL category (one level of nesting only), never the
// category itself, and a category that already has sub-categories cannot become one.
const checkParent = async (parentId, selfId = null) => {
  if (!parentId) return;
  if (!mongoose.isValidObjectId(parentId)) throw new ApiError(400, 'Choose a valid parent category');
  if (selfId && String(parentId) === String(selfId)) throw new ApiError(400, 'A category cannot be its own parent');
  const parent = await Category.findById(parentId);
  if (!parent) throw new ApiError(400, 'The parent category does not exist');
  if (parent.parent) throw new ApiError(400, 'Sub-categories can only be one level deep');
  if (parent.filter !== 'none') throw new ApiError(400, `"${parent.name}" is a built-in category and cannot have sub-categories`);
  if (selfId && (await Category.countDocuments({ parent: selfId })) > 0) {
    throw new ApiError(400, 'This category has sub-categories, so it cannot become a sub-category itself');
  }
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
  await checkParent(data.parent);
  data.image = await resolveImage(req, '');
  if (!data.image) throw new ApiError(400, 'Add an image for the category (upload one or paste a link)');
  const category = await Category.create(data); // slug is generated from the name by the model
  sendSuccess(res, { category }, 'Category created', 201);
});

export const updateCategory = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Category not found');
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  const changes = parseBody(req.body);
  if (changes.parent !== undefined) await checkParent(changes.parent, category._id);
  Object.assign(category, changes); // the slug is NOT changed, so existing links keep working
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
  const subs = await Category.countDocuments({ parent: category._id });
  if (subs > 0) {
    throw new ApiError(409, `"${category.name}" still has ${subs} sub-categor${subs === 1 ? 'y' : 'ies'}. Delete or move them first.`);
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
