// ---------------------------------------------------------------------------
// data.js (seed data)
// 7 categories and 28 original products (4 per category). Names, prices and
// descriptions are invented for Heaven Apparel. Photos are the placeholder
// stock photos stored in client/public/assets (see CREDITS.md there); they are
// referenced by path so the site looks complete without Cloudinary keys.
// Replace them with real product shoots from the admin panel later.
// ---------------------------------------------------------------------------

const P = '/assets/products/';

// Every product has 3 photos of THE SAME dress: the main photo plus two close-up
// crops of it (upper detail, hem detail) generated into assets/products/gallery.
const gallery = (photo, slug) => [`${P}${photo}`, `${P}gallery/${slug}-2.jpg`, `${P}gallery/${slug}-3.jpg`];

export const categories = [
  { name: 'New Arrivals', slug: 'new-arrivals', order: 1, filter: 'newArrival', image: `${P}unstitched-beige-embroidered.jpg`, description: 'The latest pieces from our studio, fresh this season.' },
  { name: 'Unstitched', slug: 'unstitched', order: 2, filter: 'none', image: `${P}unstitched-teal-embroidered.jpg`, description: 'Three-piece fabric sets to stitch to your own measurements.' },
  { name: 'Casual Pret', slug: 'casual-pret', order: 3, filter: 'none', image: `${P}pret-pink-solid.jpg`, description: 'Stitched everyday dresses that are ready to wear.' },
  { name: 'Luxury Pret', slug: 'luxury-pret', order: 4, filter: 'none', image: `${P}pret-maroon-embroidered.jpg`, description: 'Hand-finished ready-to-wear for dinners and festive days.' },
  { name: 'Formals', slug: 'formals', order: 5, filter: 'none', image: `${P}formal-gold-embroidered.jpg`, description: 'Heavily embellished wedding and occasion couture.' },
  { name: 'Winter Wear', slug: 'winter-wear', order: 6, filter: 'none', image: `${P}shawl-rust-printed.jpg`, description: 'Warm, fully covered and modest pieces for the cold months.' },
  { name: 'Sale', slug: 'sale', order: 7, filter: 'sale', image: `${P}unstitched-rust-printed.jpg`, description: 'Selected favourites at special prices.' },
];

// Fields: name, fabric, category (slug), collectionSlug, price, oldPrice, images, sizes, colors,
//         stock, flags, text (one line that becomes the description)
const STITCHED = ['XS', 'S', 'M', 'L', 'XL'];

export const products = [
  // ---------------- NEW ARRIVALS ----------------
  {
    name: 'Sand Jacquard', fabric: 'Self Jacquard', category: 'new-arrivals', collectionSlug: 'spring-bloom-26', price: 12500,
    images: gallery('unstitched-beige-embroidered.jpg', 'sand-jacquard'),
    sizes: [], colors: ['Beige'], stock: 24, isNewArrival: true, isFeatured: true,
    text: 'A three-piece unstitched set in sand-toned self jacquard with contrast embroidered cuffs and a matching dupatta.',
  },
  {
    name: 'Lemon Lawn', fabric: 'Cotton Lawn', category: 'new-arrivals', collectionSlug: 'spring-bloom-26', price: 11500,
    images: gallery('unstitched-yellow-embroidered.jpg', 'lemon-lawn'),
    sizes: [], colors: ['Yellow'], stock: 18, isNewArrival: true, isBestSeller: true,
    text: 'Soft lemon cotton lawn with delicate thread embroidery and an easy, straight fit. Three pieces with a matching dupatta.',
  },
  {
    name: 'Paisley Karandi', fabric: 'Cotton Karandi', category: 'new-arrivals', collectionSlug: 'winter-warmth-26', price: 9800,
    images: gallery('unstitched-maroon-printed-embroidered.jpg', 'paisley-karandi'),
    sizes: [], colors: ['Maroon'], stock: 15, isNewArrival: true,
    text: 'Printed and embroidered karandi with a rich paisley pattern in deep maroon and gold, finished with a contrast border on the sleeves.',
  },
  {
    name: 'Ikat Shawl', fabric: 'Wool Blend', category: 'new-arrivals', collectionSlug: 'winter-warmth-26', price: 14500,
    images: gallery('shawl-navy-embroidered.jpg', 'ikat-shawl'),
    sizes: ['Free Size'], colors: ['Navy', 'Red'], stock: 12, isNewArrival: true, isFeatured: true,
    text: 'A full-size wool blend shawl in a navy and red ikat weave with a finished edge. It drapes over the head and shoulders for full, warm coverage.',
  },

  // ---------------- UNSTITCHED ----------------
  {
    name: 'Butter Lawn', fabric: 'Cotton Lawn', category: 'unstitched', collectionSlug: 'spring-bloom-26', price: 11500,
    images: gallery('unstitched-mustard-embroidered.jpg', 'butter-lawn'),
    sizes: [], colors: ['Yellow'], stock: 30, isBestSeller: true, isFeatured: true,
    text: 'Butter-yellow cotton lawn with scalloped hems and fine embroidery on the front, with a matching dupatta.',
  },
  {
    name: 'Royal Blue Karandi', fabric: 'Cotton Karandi', category: 'unstitched', collectionSlug: 'winter-warmth-26', price: 7800,
    images: gallery('unstitched-navy-embroidered.jpg', 'royal-blue-karandi'),
    sizes: [], colors: ['Blue'], stock: 40,
    text: 'Deep royal blue karandi with silver thread embroidery on the neckline and hem, paired with a contrast dupatta.',
  },
  {
    name: 'Aqua Lawn', fabric: 'Cotton Lawn', category: 'unstitched', collectionSlug: 'spring-bloom-26', price: 12900,
    images: gallery('unstitched-teal-embroidered.jpg', 'aqua-lawn'),
    sizes: [], colors: ['Teal'], stock: 22, isFeatured: true,
    text: 'Soft aqua cotton lawn with cutwork sleeves, a lightly embroidered neckline and matching trousers.',
  },
  {
    name: 'Plum Jacquard', fabric: 'Self Jacquard', category: 'unstitched', collectionSlug: 'winter-warmth-26', price: 9500,
    images: gallery('unstitched-purple-embroidered.jpg', 'plum-jacquard'),
    sizes: [], colors: ['Purple'], stock: 26,
    text: 'Deep plum self jacquard with a smooth sheen, a hand-embroidered neckline and a matching shawl-style dupatta.',
  },

  // ---------------- CASUAL PRET ----------------
  {
    name: 'Sage Chiffon', fabric: 'Chiffon', category: 'casual-pret', collectionSlug: 'spring-bloom-26', price: 11900,
    images: gallery('pret-green-printed.jpg', 'sage-chiffon'),
    sizes: STITCHED, colors: ['Green'], stock: 20, isBestSeller: true,
    text: 'A stitched sage-green chiffon shirt with soft embroidery, paired with straight trousers and a sheer dupatta.',
  },
  {
    name: 'Blush Lawn', fabric: 'Cotton Lawn', category: 'casual-pret', collectionSlug: 'spring-bloom-26', price: 8500,
    images: gallery('pret-pink-solid.jpg', 'blush-lawn'),
    sizes: STITCHED, colors: ['Pink'], stock: 35,
    text: 'A blush-pink cotton lawn shirt with embroidered sleeves and straight trousers, stitched and ready to wear.',
  },
  {
    name: 'Mint Linen', fabric: 'Linen', category: 'casual-pret', collectionSlug: 'spring-bloom-26', price: 9400,
    images: gallery('pret-lgreen-solid.jpg', 'mint-linen'),
    sizes: STITCHED, colors: ['Mint Green'], stock: 28,
    text: 'A mint-green linen two-piece with an embroidered neckline, cut for an easy silhouette. Crisp, comfortable and simple to style.',
  },
  {
    name: 'Vanilla Lawn', fabric: 'Cotton Lawn', category: 'casual-pret', collectionSlug: 'spring-bloom-26', price: 15500,
    images: gallery('pret-beige-embroidered.jpg', 'vanilla-lawn'),
    sizes: STITCHED, colors: ['Beige'], stock: 16, isFeatured: true,
    text: 'A stitched cream and soft-gold three-piece in light cotton lawn with embroidered borders and a matching dupatta.',
  },

  // ---------------- LUXURY PRET ----------------
  {
    name: 'Garnet Silk', fabric: 'Pure Raw Silk', category: 'luxury-pret', collectionSlug: 'wedding-formals-26', price: 62000,
    images: gallery('pret-maroon-embroidered.jpg', 'garnet-silk'),
    sizes: STITCHED, colors: ['Maroon'], stock: 8, isFeatured: true, isBestSeller: true,
    text: 'Deep garnet raw silk with fine white threadwork on the yoke and sleeves, hand-finished and fully lined.',
  },
  {
    name: 'Saffron Jacquard', fabric: 'Self Jacquard', category: 'luxury-pret', collectionSlug: 'wedding-formals-26', price: 48500,
    images: gallery('pret-mustard-embroidered.jpg', 'saffron-jacquard'),
    sizes: STITCHED, colors: ['Mustard'], stock: 10, isNewArrival: true,
    text: 'Saffron-yellow self jacquard with fine zari detail, finished with a striped dupatta.',
  },
  {
    name: 'Scarlet Chiffon', fabric: 'Chiffon', category: 'luxury-pret', collectionSlug: 'wedding-formals-26', price: 78000,
    images: gallery('pret-red-embroidered.jpg', 'scarlet-chiffon'),
    sizes: STITCHED, colors: ['Red'], stock: 6, isFeatured: true,
    text: 'Embroidered chiffon in scarlet red with cutwork detail on a fully lined shirt, with a matching dupatta.',
  },
  {
    name: 'Dove Organza', fabric: 'Organza', category: 'luxury-pret', collectionSlug: 'wedding-formals-26', price: 55000,
    images: gallery('formal-grey-embroidered.jpg', 'dove-organza'),
    sizes: STITCHED, colors: ['Grey'], stock: 7,
    text: 'Dove-grey organza with silver threadwork and delicate scalloped borders for evening occasions.',
  },

  // ---------------- FORMALS (inquiry on WhatsApp, above Rs. 90,000) ----------------
  {
    name: 'Crimson Silk', fabric: 'Pure Raw Silk', category: 'formals', collectionSlug: 'wedding-formals-26', price: 125000,
    images: gallery('formal-dpink-embroidered.jpg', 'crimson-silk'),
    sizes: STITCHED, colors: ['Red'], stock: 4, isFeatured: true, isBestSeller: true,
    text: 'A richly embellished crimson raw silk bridal formal with gold zardozi and stonework, finished with a sheer pink net veil.',
  },
  {
    name: 'Champagne Silk', fabric: 'Pure Raw Silk', category: 'formals', collectionSlug: 'wedding-formals-26', price: 185000,
    images: gallery('formal-gold-embroidered.jpg', 'champagne-silk'),
    sizes: STITCHED, colors: ['Beige', 'Gold'], stock: 3, isFeatured: true, isNewArrival: true,
    text: 'Pure raw silk in champagne gold with zardozi and tilla work. Made to order with a three-week lead time.',
  },
  {
    name: 'Lilac Chiffon', fabric: 'Chiffon', category: 'formals', collectionSlug: 'wedding-formals-26', price: 98000,
    images: gallery('formal-lilac-embroidered.jpg', 'lilac-chiffon'),
    sizes: STITCHED, colors: ['Lilac'], stock: 5,
    text: 'Lilac chiffon with silver and crystal embroidery on the bodice, sleeves and the dupatta border.',
  },
  {
    name: 'Peacock Silk', fabric: 'Pure Raw Silk', category: 'formals', collectionSlug: 'wedding-formals-26', price: 240000,
    images: gallery('formal-teal-embroidered.jpg', 'peacock-silk'),
    sizes: STITCHED, colors: ['Teal', 'Blue'], stock: 2, isFeatured: true,
    text: 'Our signature bridal couture: peacock-blue raw silk with a heavily embroidered dupatta, hand-finished over 400 hours.',
  },

  // ---------------- WINTER WEAR (full coverage, modest pieces only) ----------------
  {
    name: 'Taupe Shawl', fabric: 'Wool Blend', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 9500,
    images: gallery('shawl-taupe-embroidered.jpg', 'taupe-shawl'),
    sizes: ['Free Size'], colors: ['Beige'], stock: 30, isBestSeller: true,
    text: 'A generous wool blend shawl in warm taupe with a fine embroidered border. Wrap it over the head and shoulders for full, warm coverage.',
  },
  {
    name: 'Rust Wool Shawl', fabric: 'Wool Blend', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 14500,
    images: gallery('shawl-rust-printed.jpg', 'rust-wool-shawl'),
    sizes: ['Free Size'], colors: ['Rust'], stock: 14, isFeatured: true,
    text: 'A full-size printed wool blend shawl in rich rust with a tonal border and a finished edge. It drapes over the head and shoulders for full, warm coverage.',
  },
  {
    name: 'Ash Khaddar', fabric: 'Khaddar', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 12500,
    images: gallery('unstitched-grey-printed.jpg', 'ash-khaddar'),
    sizes: STITCHED, colors: ['Grey'], stock: 18,
    text: 'A full-sleeve printed khaddar shirt in ash grey with straight trousers and a dark dupatta, stitched with a high neckline and a long, modest length.',
  },
  {
    name: 'Onyx Velvet', fabric: 'Velvet', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 28000,
    images: gallery('unstitched-black-printed.jpg', 'onyx-velvet'),
    sizes: STITCHED, colors: ['Black'], stock: 9, isFeatured: true,
    text: 'A black full-sleeve shirt with embroidered detail, matching trousers and a sheer dupatta: rich, warm and fully covered.',
  },

  // ---------------- SALE (oldPrice shows the original) ----------------
  {
    name: 'Pistachio Lawn', fabric: 'Cotton Lawn', category: 'sale', collectionSlug: 'spring-bloom-26', price: 7200, oldPrice: 9000,
    images: gallery('unstitched-green-printed.jpg', 'pistachio-lawn'),
    sizes: [], colors: ['Mint Green'], stock: 33,
    text: 'Light pistachio-green cotton lawn with a bold printed border and a matching dupatta.',
  },
  {
    name: 'Mosaic Lawn', fabric: 'Cotton Lawn', category: 'sale', collectionSlug: 'spring-bloom-26', price: 6500, oldPrice: 8500,
    images: gallery('unstitched-rust-printed.jpg', 'mosaic-lawn'),
    sizes: [], colors: ['Rust', 'Teal'], stock: 27, isBestSeller: true,
    text: 'A bright mosaic-print cotton lawn two-piece in rust, teal and cream: a shirt and trousers to stitch to your measurements.',
  },
  {
    name: 'Lavender Lawn', fabric: 'Cotton Lawn', category: 'sale', collectionSlug: 'spring-bloom-26', price: 5900, oldPrice: 7500,
    images: gallery('unstitched-lilac-printed.jpg', 'lavender-lawn'),
    sizes: [], colors: ['Lilac'], stock: 45,
    text: 'Lavender cotton lawn with embroidered detail on the front, a three-piece set with a matching dupatta.',
  },
  {
    name: 'Sky Linen', fabric: 'Linen', category: 'sale', collectionSlug: 'spring-bloom-26', price: 8900, oldPrice: 12000,
    images: gallery('pret-blue-printed.jpg', 'sky-linen'),
    sizes: STITCHED, colors: ['Blue'], stock: 19,
    text: 'A stitched sky-blue linen shirt with an embroidered neckline and trousers. Easy, polished and ready to wear.',
  },
];
