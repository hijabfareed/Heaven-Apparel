// ---------------------------------------------------------------------------
// categoryController.js
//   GET /api/categories        -> all categories (navigation order)
//   GET /api/categories/:slug  -> one category by slug
// ---------------------------------------------------------------------------
import Category from '../models/Category.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ order: 1, name: 1 });
  sendSuccess(res, { categories });
});

export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) throw new ApiError(404, 'Category not found');
  sendSuccess(res, { category });
});
