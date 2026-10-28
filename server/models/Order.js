// ---------------------------------------------------------------------------
// Order.js (Mongoose model)
// An order stores a SNAPSHOT of each item (name, price, image at purchase
// time) so history stays correct even if the product is edited or deleted
// later. `statusHistory` powers the tracking timeline on the order page.
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';
import { ORDER_STATUSES } from '../utils/constants.js';

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: { type: String, required: true },
    slug: String,
    fabric: String,
    image: String,
    price: { type: Number, required: true },
    size: { type: String, default: '' },
    color: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true }, // human friendly, e.g. HA-240612-4821
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: { type: [orderItemSchema], validate: [(a) => a.length > 0, 'Order has no items'] },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      email: { type: String, default: '' },
      city: { type: String, required: true },
      address: { type: String, required: true },
      postalCode: { type: String, default: '' },
    },
    paymentMethod: { type: String, enum: ['COD'], default: 'COD' },
    notes: { type: String, default: '' },
    subtotal: { type: Number, required: true },
    shippingFee: { type: Number, required: true },
    total: { type: Number, required: true },
    status: { type: String, enum: ORDER_STATUSES, default: 'Pending' },
    statusHistory: [{ status: String, at: { type: Date, default: Date.now }, _id: false }],
  },
  { timestamps: true }
);

orderSchema.index({ createdAt: -1 });

export default mongoose.model('Order', orderSchema);
