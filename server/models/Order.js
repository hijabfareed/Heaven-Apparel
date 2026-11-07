// ---------------------------------------------------------------------------
// Order.js (Mongoose model)
// An order stores a SNAPSHOT of each item (name, price, image at purchase
// time) so history stays correct even if the product is edited or deleted
// later. `statusHistory` powers the tracking timeline on the order page.
//
// Two separate state machines:
//   status          -> fulfilment (Pending, Processing, Shipped, Delivered, Cancelled)
//   payment.status  -> money (Pending, Processing, Paid, Failed, Cancelled, Refunded)
// Only the payment service may move payment.status to Paid (after server-side
// verification). Admins can never set it by hand.
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';
import { ORDER_STATUS_ALL, PAYMENT_METHODS, PAYMENT_STATUSES } from '../utils/constants.js';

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

const paymentSchema = new mongoose.Schema(
  {
    status: { type: String, enum: PAYMENT_STATUSES, default: 'Pending' },
    // Stock is taken from the products when the order is placed and given back if the payment ends unpaid
    stockReserved: { type: Boolean, default: true },
    // Amount in PKR (the shop currency) and the amount actually charged by the gateway, in its smallest unit
    amountPKR: { type: Number, default: 0 },
    chargedAmount: { type: Number, default: 0 },
    chargedCurrency: { type: String, default: '' },
    attempt: { type: Number, default: 0 }, // increases each time a payment session is started (retries)
    stripeSessionId: { type: String, default: '' },
    stripePaymentIntentId: { type: String, default: '' },
    easypaisaOrderRef: { type: String, default: '' },
    transactionId: { type: String, default: '' }, // gateway reference that proves the payment
    failureReason: { type: String, default: '' },
    paidAt: Date,
    refundedAt: Date,
    refundId: { type: String, default: '' },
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
    paymentMethod: { type: String, enum: PAYMENT_METHODS, default: 'COD' }, // the selected gateway
    payment: { type: paymentSchema, default: () => ({}) },
    notes: { type: String, default: '' },
    subtotal: { type: Number, required: true },
    shippingFee: { type: Number, required: true },
    taxAmount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    status: { type: String, enum: ORDER_STATUS_ALL, default: 'Pending' },
    statusHistory: [{ status: String, at: { type: Date, default: Date.now }, _id: false }],
  },
  { timestamps: true }
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({ 'payment.stripeSessionId': 1 });
orderSchema.index({ 'payment.stripePaymentIntentId': 1 });

export default mongoose.model('Order', orderSchema);
