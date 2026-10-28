// ---------------------------------------------------------------------------
// contentController.js  (admin-editable website text and images)
//   GET    /api/content          public: every saved section  { content: { hero: {...}, ... }, updatedAt: { hero: date } }
//   PUT    /api/content/:key     admin: replace one section's data  { data: {...} }
//   DELETE /api/content/:key     admin: forget the changes (the section goes back to its defaults)
//   POST   /api/content/upload   admin: upload one image ("image" form field), returns { url }
//
// The server does not know what each section looks like (the website defines
// that); it only makes sure what is stored is harmless: plain JSON, bounded in
// size and depth, never a script link, never a dangerous field name.
// ---------------------------------------------------------------------------
import SiteContent from '../models/SiteContent.js';
import { uploadBuffer } from '../config/cloudinary.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';

const MAX_STRING = 6000; // longest single text (policy paragraphs fit comfortably)
const MAX_ITEMS = 60; // longest list
const MAX_DEPTH = 5;
const MAX_KEYS = 100; // sections that can exist at all
const KEY_PATTERN = /^[A-Za-z0-9_-]{1,40}$/;
const FIELD_PATTERN = /^[A-Za-z0-9_]{1,40}$/;
const FORBIDDEN_FIELDS = new Set(['__proto__', 'constructor', 'prototype']);
const BAD_LINK = /^\s*(javascript|data|vbscript):/i;

const bad = (message) => new ApiError(400, message);

// Walk the submitted value and return a cleaned copy, or throw a 400 with a clear message
const clean = (value, depth = 0) => {
  if (depth > MAX_DEPTH) throw bad('The content is nested too deeply');
  if (value === null || typeof value === 'boolean') return value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw bad('Numbers must be finite');
    return value;
  }
  if (typeof value === 'string') {
    if (value.length > MAX_STRING) throw bad(`A text is too long (maximum ${MAX_STRING} characters)`);
    if (BAD_LINK.test(value)) throw bad('Links must start with https://, / or #');
    return value;
  }
  if (Array.isArray(value)) {
    if (value.length > MAX_ITEMS) throw bad(`A list can have at most ${MAX_ITEMS} items`);
    return value.map((item) => clean(item, depth + 1));
  }
  if (typeof value === 'object') {
    const out = {};
    Object.entries(value).forEach(([field, inner]) => {
      if (!FIELD_PATTERN.test(field) || FORBIDDEN_FIELDS.has(field)) throw bad('A field has an invalid name');
      out[field] = clean(inner, depth + 1);
    });
    return out;
  }
  throw bad('Unsupported content value');
};

export const getContent = asyncHandler(async (req, res) => {
  const docs = await SiteContent.find().lean();
  const content = {};
  const updatedAt = {};
  docs.forEach((d) => {
    content[d.key] = d.data;
    updatedAt[d.key] = d.updatedAt;
  });
  sendSuccess(res, { content, updatedAt });
});

export const saveContent = asyncHandler(async (req, res) => {
  const { key } = req.params;
  if (!KEY_PATTERN.test(key)) throw bad('Invalid section name');
  const body = req.body?.data;
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw bad('Send the section as { "data": { ... } }');
  const data = clean(body);

  // a new section may only be created while there is room for it
  const exists = await SiteContent.exists({ key });
  if (!exists && (await SiteContent.countDocuments()) >= MAX_KEYS) throw bad('Too many sections');

  const doc = await SiteContent.findOneAndUpdate(
    { key },
    { data, updatedBy: req.user._id },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  sendSuccess(res, { key: doc.key, data: doc.data, updatedAt: doc.updatedAt }, 'Saved');
});

export const resetContent = asyncHandler(async (req, res) => {
  const { key } = req.params;
  if (!KEY_PATTERN.test(key)) throw bad('Invalid section name');
  await SiteContent.deleteOne({ key });
  sendSuccess(res, null, 'This section is back to its original content');
});

// One image for any section's image field. Stored on Cloudinary, or on disk in development.
export const uploadContentImage = asyncHandler(async (req, res) => {
  if (!req.file) throw bad('Choose an image to upload');
  const result = await uploadBuffer(req.file.buffer, 'heaven-apparel/content');
  sendSuccess(res, { url: result.secure_url }, 'Image uploaded', 201);
});
