// ---------------------------------------------------------------------------
// Product.js (Mongoose model)
// A dress / shawl / coat. Relationship: each product BELONGS TO one Category
// (`category` stores that category's _id; .populate('category') swaps it for
// the full category document).
// Indexes make the shop fast:
//   - text index on name + description  -> full-text search (Day 16)
//   - compound indexes for the category page filters and sorting
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';
import { COLLECTIONS, INQUIRY_THRESHOLD } from '../utils/constants.js';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 80 },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    fabric: { type: String, required: [true, 'Fabric label is required'], trim: true }, // e.g. "Pure Raw Silk"
    description: { type: String, required: [true, 'Description is required'], trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: [true, 'Category is required'] },
    // NOTE: `collection` is a reserved Mongoose name, so the field is called collectionSlug
    collectionSlug: { type: String, enum: [...COLLECTIONS, ''], default: '' },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
    oldPrice: { type: Number, min: 0, default: null }, // set on sale items (shown struck through)
    images: {
      type: [String],
      validate: [(arr) => arr.length > 0, 'At least one image is required'],
    },
    sizes: { type: [String], default: [] }, // empty for unstitched fabric
    colors: { type: [String], default: [] },
    type: { type: String, trim: true, lowercase: true, default: '' }, // optional kind of item: shawl, poncho, coat, cap (menu quick links)
    stock: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// ---- Indexes ----
productSchema.index({ name: 'text', description: 'text' }, { weights: { name: 5, description: 1 }, name: 'product_text' });
productSchema.index({ category: 1, price: 1 });
productSchema.index({ collectionSlug: 1, createdAt: -1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ isNewArrival: 1, createdAt: -1 });
productSchema.index({ createdAt: -1 });

// Virtual (not stored): true when the item must be bought via WhatsApp
productSchema.virtual('isInquiryOnly').get(function isInquiryOnly() {
  return this.price > INQUIRY_THRESHOLD;
});

// Generate a unique slug from the name before validation runs
productSchema.pre('validate', async function makeSlug() {
  if (this.slug || !this.name) return;
  const base = slugify(this.name);
  let slug = base;
  let n = 1;
  // keep adding -2, -3 ... until no other product uses the slug
  while (await mongoose.models.Product.exists({ slug, _id: { $ne: this._id } })) {
    n += 1;
    slug = `${base}-${n}`;
  }
  this.slug = slug;
});

export default mongoose.model('Product', productSchema);
