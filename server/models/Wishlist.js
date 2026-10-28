// ---------------------------------------------------------------------------
// Wishlist.js (Mongoose model)
// One wishlist per user: just the ids of the saved products. Product details
// (price, stock, photos) are always read fresh from the Product collection.
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';

const wishlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  },
  { timestamps: true }
);

export default mongoose.model('Wishlist', wishlistSchema);
