// ---------------------------------------------------------------------------
// collections.js
// The three seasonal collections. Used for the New Arrivals tabs, the hero
// banners and the collection pages. `slug` values must match the `collection`
// field stored on products (see server/utils/constants.js).
// ---------------------------------------------------------------------------
export const collections = [
  {
    slug: 'winter-warmth-26',
    name: "Winter Warmth '26",
    tagline: 'Warm khaddar, wool and velvet in full-sleeve silhouettes',
    image: '/assets/hero/festive-luxury.jpg',
    imagePosition: '58% 30%',
    cardImage: '/assets/products/shawl-rust-printed.jpg',
  },
  {
    slug: 'spring-bloom-26',
    name: "Spring Bloom '26",
    tagline: 'Soft florals, lawn and cotton for easy everyday wear',
    image: '/assets/hero/pret-luxury.jpg',
    imagePosition: '38% 30%',
    cardImage: '/assets/products/pret-pink-solid.jpg',
  },
  {
    slug: 'wedding-formals-26',
    name: "Wedding Formals '26",
    tagline: 'Hand-embellished chiffon and silk for the wedding season',
    image: '/assets/hero/bridal-luxury.jpg',
    imagePosition: '50% 30%',
    cardImage: '/assets/products/formal-dpink-embroidered.jpg',
  },
];

// slug -> collection, for quick lookups
export const collectionBySlug = Object.fromEntries(collections.map((c) => [c.slug, c]));
