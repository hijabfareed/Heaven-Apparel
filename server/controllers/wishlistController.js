// ---------------------------------------------------------------------------
// wishlistController.js (all routes need a logged-in user)
//   GET    /api/wishlist              saved product ids (deleted products are dropped)
//   POST   /api/wishlist/items        save a product
//   DELETE /api/wishlist/items/:productId   remove a product
//   POST   /api/wishlist/merge        merge a guest wishlist (from localStorage) at login
// Responses carry `productIds`; the client loads each product from /api/products/:id.
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';
import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';

// Product ids that still exist in the catalogue, as strings, in the order saved
const existingProductIds = async (ids) => {
  if (!ids.length) return [];
  const found = await Product.find({ _id: { $in: ids } }).select('_id');
  const keep = new Set(found.map((p) => String(p._id)));
  return ids.map(String).filter((id) => keep.has(id));
};

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) return sendSuccess(res, { productIds: [] });

  // Remove products that were deleted from the shop, so the count stays true
  const productIds = await existingProductIds(wishlist.products);
  if (productIds.length !== wishlist.products.length) {
    wishlist.products = productIds;
    await wishlist.save();
  }
  sendSuccess(res, { productIds });
});

export const addItem = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  if (!(await Product.exists({ _id: productId }))) throw new ApiError(404, 'Product not found');

  const wishlist = await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $addToSet: { products: productId } }, // saving twice keeps one copy
    { upsert: true, new: true }
  );
  sendSuccess(res, { productIds: wishlist.products.map(String) }, 'Saved to your wishlist');
});

export const removeItem = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.productId)) throw new ApiError(404, 'Product not in your wishlist');
  const wishlist = await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $pull: { products: req.params.productId } },
    { new: true }
  );
  sendSuccess(res, { productIds: wishlist ? wishlist.products.map(String) : [] }, 'Removed from your wishlist');
});

export const mergeWishlist = asyncHandler(async (req, res) => {
  const ids = await existingProductIds([...new Set(req.body.productIds)]);
  const wishlist = await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $addToSet: { products: { $each: ids } } },
    { upsert: true, new: true }
  );
  sendSuccess(res, { productIds: wishlist.products.map(String) });
});
