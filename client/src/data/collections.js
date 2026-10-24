// ---------------------------------------------------------------------------
// collections.js
// The three seasonal collections. Used for the New Arrivals tabs and the
// collection pages. `slug` values must match the `collectionSlug` field stored
// on products (see server/utils/constants.js). Collections carry no photos of
// their own, so no picture is ever repeated for them.
// ---------------------------------------------------------------------------
export const collections = [
  {
    slug: 'winter-warmth-26',
    name: "Winter Warmth '26",
    tagline: 'Warm khaddar, wool and velvet in full-sleeve silhouettes',
  },
  {
    slug: 'spring-bloom-26',
    name: "Spring Bloom '26",
    tagline: 'Soft florals, lawn and cotton for easy everyday wear',
  },
  {
    slug: 'wedding-formals-26',
    name: "Wedding Formals '26",
    tagline: 'Hand-embellished chiffon and silk for the wedding season',
  },
];

// slug -> collection, for quick lookups
export const collectionBySlug = Object.fromEntries(collections.map((c) => [c.slug, c]));
