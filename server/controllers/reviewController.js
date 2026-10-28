// ---------------------------------------------------------------------------
// reviewController.js
//   GET    /api/products/:idOrSlug/reviews   public: reviews + rating summary
//   POST   /api/products/:idOrSlug/reviews   logged-in customer: write a review (once per product)
//   DELETE /api/admin/reviews/:id            admin: remove a review (moderation)
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';

const findProduct = (idOrSlug) =>
  mongoose.isValidObjectId(idOrSlug) ? Product.findById(idOrSlug) : Product.findOne({ slug: idOrSlug });

// "Hijab Fareed" -> "Hijab F." so reviews show a name without a full surname
const displayName = (name = '') => {
  const [first, ...rest] = name.trim().split(/\s+/);
  return rest.length ? `${first} ${rest[0][0]}.` : first || 'Customer';
};

// Average stars and how many of each star rating
const summarise = async (productId) => {
  const [row] = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: null,
        count: { $sum: 1 },
        average: { $avg: '$rating' },
        five: { $sum: { $cond: [{ $eq: ['$rating', 5] }, 1, 0] } },
        four: { $sum: { $cond: [{ $eq: ['$rating', 4] }, 1, 0] } },
        three: { $sum: { $cond: [{ $eq: ['$rating', 3] }, 1, 0] } },
        two: { $sum: { $cond: [{ $eq: ['$rating', 2] }, 1, 0] } },
        one: { $sum: { $cond: [{ $eq: ['$rating', 1] }, 1, 0] } },
      },
    },
  ]);
  if (!row) return { count: 0, average: 0, distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } };
  return {
    count: row.count,
    average: Math.round(row.average * 10) / 10,
    distribution: { 5: row.five, 4: row.four, 3: row.three, 2: row.two, 1: row.one },
  };
};

const shape = (review) => ({
  _id: review._id,
  rating: review.rating,
  title: review.title,
  comment: review.comment,
  verifiedPurchase: review.verifiedPurchase,
  author: displayName(review.user?.name),
  createdAt: review.createdAt,
});

export const listReviews = asyncHandler(async (req, res) => {
  const product = await findProduct(req.params.idOrSlug);
  if (!product) throw new ApiError(404, 'Product not found');

  const [reviews, summary] = await Promise.all([
    Review.find({ product: product._id }).populate('user', 'name').sort({ createdAt: -1 }).limit(50),
    summarise(product._id),
  ]);
  sendSuccess(res, { reviews: reviews.map(shape), summary });
});

export const createReview = asyncHandler(async (req, res) => {
  if (req.user.role === 'admin') throw new ApiError(403, 'Only customers can write reviews');
  const product = await findProduct(req.params.idOrSlug);
  if (!product) throw new ApiError(404, 'Product not found');

  const existing = await Review.exists({ product: product._id, user: req.user._id });
  if (existing) throw new ApiError(409, 'You have already reviewed this product');

  const delivered = await Order.exists({ user: req.user._id, status: 'Delivered', 'items.product': product._id });
  const { rating, title = '', comment } = req.body;
  let review;
  try {
    review = await Review.create({
      product: product._id, user: req.user._id, rating, title, comment, verifiedPurchase: Boolean(delivered),
    });
  } catch (err) {
    if (err.code === 11000) throw new ApiError(409, 'You have already reviewed this product');
    throw err;
  }
  review.user = req.user; // so the response shows the author name
  sendSuccess(res, { review: shape(review), summary: await summarise(product._id) }, 'Thank you for your review', 201);
});

export const deleteReview = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Review not found');
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  sendSuccess(res, { summary: await summarise(review.product) }, 'Review removed');
});
