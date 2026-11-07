// ---------------------------------------------------------------------------
// PaymentEvent.js (Mongoose model)
// One row per gateway webhook event we have already processed. The unique
// eventId makes a repeated delivery of the same Stripe event a no-op, so an
// order can never be processed twice. Rows expire after 60 days.
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';

const paymentEventSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true },
    gateway: { type: String, default: 'STRIPE' },
    type: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now, expires: 60 * 24 * 60 * 60 }, // TTL: 60 days
  },
  { versionKey: false }
);

export default mongoose.model('PaymentEvent', paymentEventSchema);
