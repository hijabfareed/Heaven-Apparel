// ---------------------------------------------------------------------------
// slugify.js
// "Noor Winter '26" -> "noor-winter-26". Slugs are the readable ids used in
// URLs (/product/mehr) instead of long database ids.
// ---------------------------------------------------------------------------
export const slugify = (text) =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '') // drop apostrophes
    .replace(/[^a-z0-9]+/g, '-') // everything else becomes a dash
    .replace(/^-+|-+$/g, ''); // no leading/trailing dashes
