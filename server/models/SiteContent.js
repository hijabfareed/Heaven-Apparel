// ---------------------------------------------------------------------------
// SiteContent.js (Mongoose model)
// The text and images an admin has changed on the website. One document per
// "section" of the site (hero, promo, footer, ...). `data` holds that section's
// fields as plain JSON. A section with no document simply uses the defaults
// that ship with the website (client/src/data/contentDefaults.js), so deleting
// a document = "reset this section to the original".
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';

const siteContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^[A-Za-z0-9_-]{1,40}$/, 'Invalid section name'],
    },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true, minimize: false }
);

export default mongoose.model('SiteContent', siteContentSchema);
