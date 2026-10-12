// ---------------------------------------------------------------------------
// Category.js (Mongoose model)
// One of the 7 shop categories. `filter` lets two categories behave like
// "smart" lists:
//   'newArrival' -> also shows every product flagged isNewArrival
//   'sale'       -> also shows every product that has an oldPrice
//   'none'       -> only products assigned to this category
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Category name is required'], trim: true, unique: true },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, default: '' },
    image: { type: String, default: '' },
    order: { type: Number, default: 0 }, // controls navigation order
    filter: { type: String, enum: ['none', 'newArrival', 'sale'], default: 'none' },
  },
  { timestamps: true }
);

// Build the slug from the name when it is missing
categorySchema.pre('validate', function makeSlug() {
  if (!this.slug && this.name) this.slug = slugify(this.name);
});

export default mongoose.model('Category', categorySchema);
