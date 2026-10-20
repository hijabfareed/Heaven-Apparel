// ---------------------------------------------------------------------------
// data.js (seed data)
// 7 categories and 28 original products (4 per category). Names, prices and
// descriptions are invented for Heaven Apparel. Photos are the placeholder
// stock photos stored in client/public/assets (see CREDITS.md there); they are
// referenced by path so the site looks complete without Cloudinary keys.
// Replace them with real product shoots from the admin panel later.
// ---------------------------------------------------------------------------

const P = '/assets/products/';
const H = '/assets/hero/';

export const categories = [
  { name: 'New Arrivals', slug: 'new-arrivals', order: 1, filter: 'newArrival', image: `${P}unstitched-beige-embroidered.jpg`, description: 'The latest pieces from our studio, fresh this season.' },
  { name: 'Unstitched', slug: 'unstitched', order: 2, filter: 'none', image: `${P}unstitched-teal-embroidered.jpg`, description: 'Three-piece fabric sets to stitch to your own measurements.' },
  { name: 'Casual Pret', slug: 'casual-pret', order: 3, filter: 'none', image: `${P}pret-pink-solid.jpg`, description: 'Stitched everyday dresses that are ready to wear.' },
  { name: 'Luxury Pret', slug: 'luxury-pret', order: 4, filter: 'none', image: `${P}pret-maroon-embroidered.jpg`, description: 'Hand-finished ready-to-wear for dinners and festive days.' },
  { name: 'Formals', slug: 'formals', order: 5, filter: 'none', image: `${P}formal-gold-embroidered.jpg`, description: 'Heavily embellished wedding and occasion couture.' },
  { name: 'Winter Wear', slug: 'winter-wear', order: 6, filter: 'none', image: `${P}shawl-rust-wool.jpg`, description: 'Warm, fully covered and modest pieces for the cold months.' },
  { name: 'Sale', slug: 'sale', order: 7, filter: 'sale', image: `${P}unstitched-rust-printed.jpg`, description: 'Selected favourites at special prices.' },
];

// Fields: name, fabric, category (slug), collectionSlug, price, oldPrice, images, sizes, colors,
//         stock, flags, text (one line that becomes the description)
const STITCHED = ['XS', 'S', 'M', 'L', 'XL'];

export const products = [
  // ---------------- NEW ARRIVALS ----------------
  {
    name: 'Sand Jacquard', fabric: 'Self Jacquard', category: 'new-arrivals', collectionSlug: 'spring-bloom-26', price: 12500,
    images: [`${P}unstitched-beige-embroidered.jpg`, `${P}unstitched-mustard-embroidered.jpg`, `${P}unstitched-yellow-embroidered.jpg`],
    sizes: [], colors: ['Beige', 'Gold'], stock: 24, isNewArrival: true, isFeatured: true,
    text: 'A three-piece unstitched set in soft self jacquard with tonal thread embroidery on the neckline and sleeves.',
  },
  {
    name: 'Lemon Khaddar', fabric: 'Slub Khaddar', category: 'new-arrivals', collectionSlug: 'winter-warmth-26', price: 11500,
    images: [`${P}unstitched-yellow-embroidered.jpg`, `${P}unstitched-mustard-embroidered.jpg`, `${P}unstitched-beige-embroidered.jpg`],
    sizes: [], colors: ['Yellow', 'Mustard'], stock: 18, isNewArrival: true, isBestSeller: true,
    text: 'Warm slub khaddar in sunshine yellow with a delicately embroidered front panel and a matching printed shawl.',
  },
  {
    name: 'Paisley Karandi', fabric: 'Cotton Karandi', category: 'new-arrivals', collectionSlug: 'winter-warmth-26', price: 9800,
    images: [`${P}unstitched-maroon-printed-embroidered.jpg`, `${P}unstitched-rust-printed.jpg`, `${P}unstitched-purple-embroidered.jpg`],
    sizes: [], colors: ['Maroon'], stock: 15, isNewArrival: true,
    text: 'Printed and embroidered karandi in deep maroon, finished with a contrast border on the sleeves.',
  },
  {
    name: 'Midnight Shawl', fabric: 'Wool Blend', category: 'new-arrivals', collectionSlug: 'winter-warmth-26', price: 14500,
    images: [`${P}shawl-navy-embroidered.jpg`, `${P}shawl-beige-embroidered.jpg`, `${P}shawl-black-embroidered.jpg`],
    sizes: ['Free Size'], colors: ['Navy'], stock: 12, isNewArrival: true, isFeatured: true,
    text: 'A full-size embroidered wool blend shawl with a hand-finished border. It drapes generously over the shoulders and arms.',
  },

  // ---------------- UNSTITCHED ----------------
  {
    name: 'Mustard Karandi', fabric: 'Cotton Karandi', category: 'unstitched', collectionSlug: 'winter-warmth-26', price: 11500,
    images: [`${P}unstitched-mustard-embroidered.jpg`, `${P}unstitched-yellow-embroidered.jpg`, `${H}pret-luxury.jpg`],
    sizes: [], colors: ['Mustard', 'Gold'], stock: 30, isBestSeller: true, isFeatured: true,
    text: 'Mustard karandi with chikankari-style embroidery and a heavily worked border dupatta.',
  },
  {
    name: 'Indigo Lawn', fabric: 'Cotton Lawn', category: 'unstitched', collectionSlug: 'spring-bloom-26', price: 7800,
    images: [`${P}unstitched-navy-embroidered.jpg`, `${P}unstitched-blue-printed.jpg`, `${P}unstitched-lilac-printed.jpg`],
    sizes: [], colors: ['Navy'], stock: 40,
    text: 'Breathable cotton lawn in midnight navy with scattered floral embroidery and a printed voile dupatta.',
  },
  {
    name: 'Teal Jacquard', fabric: 'Self Jacquard', category: 'unstitched', collectionSlug: 'spring-bloom-26', price: 12900,
    images: [`${P}unstitched-teal-embroidered.jpg`, `${P}unstitched-green-printed.jpg`, `${P}unstitched-beige-embroidered.jpg`],
    sizes: [], colors: ['Teal', 'Green'], stock: 22, isFeatured: true,
    text: 'Teal self jacquard with a fine embroidered neckline, cutwork sleeves and a matching embroidered trouser hem.',
  },
  {
    name: 'Plum Lawn', fabric: 'Cotton Lawn', category: 'unstitched', collectionSlug: 'spring-bloom-26', price: 9500,
    images: [`${P}unstitched-purple-embroidered.jpg`, `${P}unstitched-lilac-printed.jpg`, `${P}unstitched-pink-printed.jpg`],
    sizes: [], colors: ['Purple', 'Lilac'], stock: 26,
    text: 'Plum lawn with a light embroidered front and a crinkle chiffon dupatta, made for warm afternoons.',
  },

  // ---------------- CASUAL PRET ----------------
  {
    name: 'Forest Khaddar', fabric: 'Slub Khaddar', category: 'casual-pret', collectionSlug: 'winter-warmth-26', price: 11900,
    images: [`${P}pret-green-printed.jpg`, `${P}pret-blue-printed.jpg`, `${P}pret-lgreen-solid.jpg`],
    sizes: STITCHED, colors: ['Green'], stock: 20, isBestSeller: true,
    text: 'A stitched printed khaddar shirt with straight trousers and a woven shawl. Relaxed fit, full sleeves.',
  },
  {
    name: 'Rose Lawn', fabric: 'Cotton Lawn', category: 'casual-pret', collectionSlug: 'spring-bloom-26', price: 8500,
    images: [`${P}pret-pink-solid.jpg`, `${P}pret-lgreen-solid.jpg`, `${P}pret-beige-embroidered.jpg`],
    sizes: STITCHED, colors: ['Pink'], stock: 35,
    text: 'Soft pink solid lawn shirt with a gathered hem and neat pintuck detail, paired with cigarette trousers.',
  },
  {
    name: 'Mint Linen', fabric: 'Linen', category: 'casual-pret', collectionSlug: 'spring-bloom-26', price: 9400,
    images: [`${P}pret-lgreen-solid.jpg`, `${P}pret-pink-solid.jpg`, `${P}pret-green-printed.jpg`],
    sizes: STITCHED, colors: ['Mint Green'], stock: 28,
    text: 'A mint linen two-piece cut for an easy silhouette. Comfortable, crisp and simple to style.',
  },
  {
    name: 'Almond Karandi', fabric: 'Cotton Karandi', category: 'casual-pret', collectionSlug: 'winter-warmth-26', price: 15500,
    images: [`${P}pret-beige-embroidered.jpg`, `${P}pret-red-embroidered.jpg`, `${P}pret-mustard-embroidered.jpg`],
    sizes: STITCHED, colors: ['Beige'], stock: 16, isFeatured: true,
    text: 'Beige karandi shirt with threadwork on the yoke and sleeves, finished with a matching embroidered dupatta.',
  },

  // ---------------- LUXURY PRET ----------------
  {
    name: 'Garnet Silk', fabric: 'Pure Raw Silk', category: 'luxury-pret', collectionSlug: 'wedding-formals-26', price: 62000,
    images: [`${P}pret-maroon-embroidered.jpg`, `${P}pret-red-embroidered.jpg`, `${H}festive-luxury.jpg`],
    sizes: STITCHED, colors: ['Maroon'], stock: 8, isFeatured: true, isBestSeller: true,
    text: 'Pure raw silk in deep maroon with zari and dabka embroidery. Hand-finished with a tasselled organza dupatta.',
  },
  {
    name: 'Saffron Jacquard', fabric: 'Self Jacquard', category: 'luxury-pret', collectionSlug: 'wedding-formals-26', price: 48500,
    images: [`${P}pret-mustard-embroidered.jpg`, `${H}pret-luxury.jpg`, `${P}pret-beige-embroidered.jpg`],
    sizes: STITCHED, colors: ['Mustard', 'Gold'], stock: 10, isNewArrival: true,
    text: 'Gold-toned self jacquard with fine zari motifs and a pearl-trimmed neckline.',
  },
  {
    name: 'Scarlet Chiffon', fabric: 'Chiffon', category: 'luxury-pret', collectionSlug: 'wedding-formals-26', price: 78000,
    images: [`${P}pret-red-embroidered.jpg`, `${P}pret-maroon-embroidered.jpg`, `${P}formal-dpink-embroidered.jpg`],
    sizes: STITCHED, colors: ['Red'], stock: 6, isFeatured: true,
    text: 'Embroidered chiffon in ruby red with sequin detail on a fully lined shirt and a net dupatta.',
  },
  {
    name: 'Dove Organza', fabric: 'Organza', category: 'luxury-pret', collectionSlug: 'wedding-formals-26', price: 55000,
    images: [`${P}formal-grey-embroidered.jpg`, `${P}formal-lilac-embroidered.jpg`, `${H}bridal-luxury.jpg`],
    sizes: STITCHED, colors: ['Grey'], stock: 7,
    text: 'Dove-grey organza with silver threadwork and delicate scalloped borders for evening occasions.',
  },

  // ---------------- FORMALS (inquiry on WhatsApp, above Rs. 90,000) ----------------
  {
    name: 'Rosewood Chiffon', fabric: 'Chiffon', category: 'formals', collectionSlug: 'wedding-formals-26', price: 125000,
    images: [`${P}formal-dpink-embroidered.jpg`, `${H}bridal-luxury.jpg`, `${P}formal-lilac-embroidered.jpg`],
    sizes: STITCHED, colors: ['Deep Pink', 'Pink'], stock: 4, isFeatured: true, isBestSeller: true,
    text: 'A heavily embellished chiffon formal with hand-cut sequins, pearls and a sweeping embroidered dupatta.',
  },
  {
    name: 'Antique Gold', fabric: 'Pure Raw Silk', category: 'formals', collectionSlug: 'wedding-formals-26', price: 185000,
    images: [`${P}formal-gold-embroidered.jpg`, `${H}bridal-couture.jpg`, `${P}formal-teal-embroidered.jpg`],
    sizes: STITCHED, colors: ['Gold'], stock: 3, isFeatured: true, isNewArrival: true,
    text: 'Pure raw silk in antique gold with zardozi and tilla work. Made to order with a three-week lead time.',
  },
  {
    name: 'Lilac Chiffon', fabric: 'Chiffon', category: 'formals', collectionSlug: 'wedding-formals-26', price: 98000,
    images: [`${P}formal-lilac-embroidered.jpg`, `${P}formal-grey-embroidered.jpg`, `${H}bridal-luxury.jpg`],
    sizes: STITCHED, colors: ['Lilac'], stock: 5,
    text: 'Lilac chiffon with silver and crystal embroidery on the bodice, sleeves and the dupatta border.',
  },
  {
    name: 'Emerald Silk', fabric: 'Pure Raw Silk', category: 'formals', collectionSlug: 'wedding-formals-26', price: 240000,
    images: [`${P}formal-teal-embroidered.jpg`, `${H}bridal-couture.jpg`, `${P}formal-gold-embroidered.jpg`],
    sizes: STITCHED, colors: ['Teal', 'Emerald'], stock: 2, isFeatured: true,
    text: 'Our signature bridal couture: emerald-teal raw silk, hand-embroidered for over 400 hours.',
  },

  // ---------------- WINTER WEAR (full coverage, modest pieces only) ----------------
  {
    name: 'Taupe Shawl', fabric: 'Wool Blend', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 9500,
    images: [`${P}shawl-brown-wool.jpg`, `${P}shawl-dpink-wool.jpg`, `${P}shawl-rust-wool.jpg`],
    sizes: ['Free Size'], colors: ['Brown', 'Grey'], stock: 30, isBestSeller: true,
    text: 'A generous open-weave wool blend shawl. Wrap it over the head and shoulders for full, warm coverage.',
  },
  {
    name: 'Rust Poncho', fabric: 'Wool Blend', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 14500,
    images: [`${P}shawl-rust-wool.jpg`, `${P}shawl-dpink-wool.jpg`, `${P}shawl-brown-wool.jpg`],
    sizes: ['S/M', 'L/XL'], colors: ['Rust'], stock: 14, isFeatured: true,
    text: 'A full-length wool poncho cloak in warm rust. It falls below the hip and covers the arms completely.',
  },
  {
    name: 'Ash Khaddar', fabric: 'Khaddar', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 12500,
    images: [`${P}unstitched-grey-printed.jpg`, `${P}trouser-black-plain.jpg`, `${P}unstitched-black-printed.jpg`],
    sizes: STITCHED, colors: ['Grey', 'Black'], stock: 18,
    text: 'A full-sleeve khaddar shirt with straight trousers, stitched with a high neckline and a long, modest length.',
  },
  {
    name: 'Onyx Velvet', fabric: 'Velvet', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 28000,
    images: [`${P}unstitched-black-printed.jpg`, `${P}shawl-black-embroidered.jpg`, `${P}trouser-black-embroidered.jpg`],
    sizes: STITCHED, colors: ['Black', 'Emerald'], stock: 9, isFeatured: true,
    text: 'A velvet full-sleeve shirt with embroidered cuffs and matching trousers: rich, warm and fully covered.',
  },

  // ---------------- SALE (oldPrice shows the original) ----------------
  {
    name: 'Moss Khaddar', fabric: 'Slub Khaddar', category: 'sale', collectionSlug: 'winter-warmth-26', price: 7200, oldPrice: 9000,
    images: [`${P}unstitched-green-printed.jpg`, `${P}unstitched-grey-printed.jpg`, `${P}unstitched-black-printed.jpg`],
    sizes: [], colors: ['Green'], stock: 33,
    text: 'Printed khaddar in forest green. A three-piece set with a printed shawl.',
  },
  {
    name: 'Terracotta Khaddar', fabric: 'Slub Khaddar', category: 'sale', collectionSlug: 'winter-warmth-26', price: 6500, oldPrice: 8500,
    images: [`${P}unstitched-rust-printed.jpg`, `${P}unstitched-pink-printed.jpg`, `${P}unstitched-green-printed.jpg`],
    sizes: [], colors: ['Rust'], stock: 27, isBestSeller: true,
    text: 'Rust printed khaddar with an all-over botanical pattern and a coordinating dupatta.',
  },
  {
    name: 'Lavender Lawn', fabric: 'Cotton Lawn', category: 'sale', collectionSlug: 'spring-bloom-26', price: 5900, oldPrice: 7500,
    images: [`${P}unstitched-lilac-printed.jpg`, `${P}unstitched-blue-printed.jpg`, `${P}unstitched-pink-printed.jpg`],
    sizes: [], colors: ['Lilac'], stock: 45,
    text: 'Lilac printed lawn, light and soft. A three-piece set with a voile dupatta.',
  },
  {
    name: 'Cobalt Linen', fabric: 'Linen', category: 'sale', collectionSlug: 'spring-bloom-26', price: 8900, oldPrice: 12000,
    images: [`${P}pret-blue-printed.jpg`, `${P}pret-green-printed.jpg`, `${P}pret-pink-solid.jpg`],
    sizes: STITCHED, colors: ['Blue'], stock: 19,
    text: 'A stitched blue printed linen shirt with trousers. Easy, polished and ready to wear.',
  },
];
