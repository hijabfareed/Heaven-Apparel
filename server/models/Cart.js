// ---------------------------------------------------------------------------
// Cart.js (Mongoose model)
// One cart document per user. Items store only references (product id, size,
// colour, quantity); prices are looked up from the Product collection every
// time, so a cart can never hold a stale or tampered price. Totals are
// computed on the server in cartController.
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    size: { type: String, default: '' },
    color: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1, max: 10, default: 1 },
  },
  { _id: true }
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: { type: [cartItemSchema], default: [] },
    // Short lock taken while an order is being placed, so a double click cannot create two orders
    checkoutLockUntil: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Cart', cartSchema);
