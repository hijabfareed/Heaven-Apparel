// ---------------------------------------------------------------------------
// data.js (seed data)
// 8 categories (one of them a sub-category) and 46 original products. Names, prices and descriptions are
// invented for Heaven Apparel. Photos are placeholder stock photos stored in
// client/public/assets (see CREDITS.md there); they are referenced by path so
// the site looks complete without Cloudinary keys. Replace them with real
// product shoots from the admin panel later.
//
// IMAGE RULE: every photo is used exactly once on the whole site. Each product
// has its own photo, each category its own card photo (assets/categories),
// and no photo is reused as a crop, hover image or banner elsewhere.
//
// HOME PAGE RULE: the flags isNewArrival, isFeatured, isBestSeller and a sale
// price (oldPrice) are never combined on one product, so a product can only
// appear in one home-page section (new arrival tabs, Spotted, Best Sellers,
// Sale) and no photo is shown twice on the same page.
// ---------------------------------------------------------------------------

const P = '/assets/products/';
const C = '/assets/categories/';

// A product's photos: its own file(s) only (no generated crops of the same picture)
const photos = (...files) => files.map((f) => `${P}${f}`);

export const categories = [
  { name: 'New Arrivals', slug: 'new-arrivals', order: 1, filter: 'newArrival', image: `${C}new-arrivals.jpg`, description: 'The latest pieces from our studio, fresh this season.' },
  { name: 'Unstitched', slug: 'unstitched', order: 2, filter: 'none', image: `${C}unstitched.jpg`, description: 'Three-piece fabric sets to stitch to your own measurements.' },
  { name: 'Casual Pret', slug: 'casual-pret', order: 3, filter: 'none', image: `${C}casual-pret.jpg`, description: 'Stitched everyday dresses that are ready to wear.' },
  { name: 'Luxury Pret', slug: 'luxury-pret', order: 4, filter: 'none', image: `${C}luxury-pret.jpg`, description: 'Hand-finished ready-to-wear for dinners and festive days.' },
  { name: 'Formals', slug: 'formals', order: 5, filter: 'none', image: `${C}formals.jpg`, description: 'Heavily embellished wedding and occasion couture.' },
  { name: 'Winter Wear', slug: 'winter-wear', order: 6, filter: 'none', image: `${C}winter-wear.jpg`, description: 'Warm, fully covered winter suits and shawls for the cold months.' },
  // A SUB-CATEGORY of Winter Wear (`parent` is the parent's slug). It is not shown in the home-page
  // category tiles; it appears on the Winter Wear page and in the menu, right under its parent.
  { name: 'Winter Essentials', slug: 'winter-essentials', order: 7, filter: 'none', parent: 'winter-wear', image: `${C}winter-essentials.jpg`, description: 'Coats, ponchos and caps to layer over any winter outfit.' },
  { name: 'Sale', slug: 'sale', order: 8, filter: 'sale', image: `${C}sale.jpg`, description: 'Selected favourites at special prices.' },
];

// Fields: name, fabric, category (slug), collectionSlug, price, oldPrice, type (optional: shawl, poncho, coat, cap), images, sizes, colors,
//         stock, flags, text (one line that becomes the description)
const STITCHED = ['XS', 'S', 'M', 'L', 'XL'];
const PONCHO_SIZES = ['S/M', 'L/XL']; // ponchos
const FREE = ['Free Size'];

export const products = [
  // ---------------- NEW ARRIVALS ----------------
  {
    name: 'Ivory Cutwork', fabric: 'Cotton Lawn', category: 'new-arrivals', collectionSlug: 'spring-bloom-26', price: 12500,
    images: photos('unstitched-ivory-cutwork.jpg'),
    sizes: [], colors: ['Ivory'], stock: 24, isNewArrival: true,
    text: 'A three-piece unstitched set in ivory cotton lawn with tonal embroidery, a printed border and a matching dupatta.',
  },
  {
    name: 'Lemon Lawn', fabric: 'Cotton Lawn', category: 'new-arrivals', collectionSlug: 'spring-bloom-26', price: 11500,
    images: photos('unstitched-yellow-embroidered.jpg'),
    sizes: [], colors: ['Yellow'], stock: 18, isNewArrival: true,
    text: 'Soft lemon cotton lawn with delicate thread embroidery and an easy, straight fit. Three pieces with a matching dupatta.',
  },
  {
    name: 'Paisley Karandi', fabric: 'Cotton Karandi', category: 'new-arrivals', collectionSlug: 'winter-warmth-26', price: 9800,
    images: photos('unstitched-maroon-printed-embroidered.jpg'),
    sizes: [], colors: ['Maroon'], stock: 15, isNewArrival: true,
    text: 'Printed and embroidered karandi with a rich paisley pattern in deep maroon and gold, finished with a contrast border on the sleeves.',
  },

  // ---------------- UNSTITCHED ----------------
  {
    name: 'Butter Lawn', fabric: 'Cotton Lawn', category: 'unstitched', collectionSlug: 'spring-bloom-26', price: 11500,
    images: photos('unstitched-mustard-embroidered.jpg'),
    sizes: [], colors: ['Yellow'], stock: 30, isBestSeller: true,
    text: 'Butter-yellow cotton lawn with scalloped hems and fine embroidery on the front, with a matching dupatta.',
  },
  {
    name: 'Royal Blue Karandi', fabric: 'Cotton Karandi', category: 'unstitched', collectionSlug: 'winter-warmth-26', price: 7800,
    images: photos('unstitched-navy-embroidered.jpg'),
    sizes: [], colors: ['Blue'], stock: 40, isBestSeller: true,
    text: 'Deep royal blue karandi with silver thread embroidery on the neckline and hem, paired with a contrast dupatta.',
  },
  {
    name: 'Periwinkle Lawn', fabric: 'Cotton Lawn', category: 'unstitched', collectionSlug: 'spring-bloom-26', price: 12900,
    images: photos('unstitched-periwinkle.jpg'),
    sizes: [], colors: ['Blue', 'Lilac'], stock: 22,
    text: 'Soft periwinkle cotton lawn with a block-printed panel on the front and sleeves, three pieces with a matching dupatta.',
  },
  {
    name: 'Plum Jacquard', fabric: 'Self Jacquard', category: 'unstitched', collectionSlug: 'winter-warmth-26', price: 9500,
    images: photos('unstitched-purple-embroidered.jpg'),
    sizes: [], colors: ['Purple'], stock: 26,
    text: 'Deep plum self jacquard with a smooth sheen, a hand-embroidered neckline and a matching shawl-style dupatta.',
  },

  // ---------------- CASUAL PRET ----------------
  {
    name: 'Sage Chiffon', fabric: 'Chiffon', category: 'casual-pret', collectionSlug: 'spring-bloom-26', price: 11900,
    images: photos('pret-green-printed.jpg'),
    sizes: STITCHED, colors: ['Green'], stock: 20, isBestSeller: true,
    text: 'A stitched sage-green chiffon shirt with soft embroidery, paired with straight trousers and a sheer dupatta.',
  },
  {
    name: 'Cherry Print Lawn', fabric: 'Cotton Lawn', category: 'casual-pret', collectionSlug: 'spring-bloom-26', price: 9800,
    images: photos('pret-cherry-print.jpg'),
    sizes: STITCHED, colors: ['Red'], stock: 35, isBestSeller: true,
    text: 'A stitched cherry-red lawn shirt with a floral printed dupatta and straight trousers, ready to wear.',
  },
  {
    name: 'Mint Linen', fabric: 'Linen', category: 'casual-pret', collectionSlug: 'spring-bloom-26', price: 9400,
    images: photos('pret-lgreen-solid.jpg'),
    sizes: STITCHED, colors: ['Mint Green'], stock: 28, isNewArrival: true,
    text: 'A mint-green linen two-piece with an embroidered neckline, cut for an easy silhouette. Crisp, comfortable and simple to style.',
  },
  {
    name: 'Vanilla Lawn', fabric: 'Cotton Lawn', category: 'casual-pret', collectionSlug: 'spring-bloom-26', price: 15500,
    images: photos('pret-beige-embroidered.jpg'),
    sizes: STITCHED, colors: ['Beige'], stock: 16, isFeatured: true,
    text: 'A stitched cream and soft-gold three-piece in light cotton lawn with embroidered borders and a matching dupatta.',
  },

  // ---------------- LUXURY PRET ----------------
  {
    name: 'Jade Organza', fabric: 'Organza', category: 'luxury-pret', collectionSlug: 'spring-bloom-26', price: 28500,
    images: photos('pret-jade-organza.jpg'),
    sizes: STITCHED, colors: ['Teal', 'Green'], stock: 8, isFeatured: true,
    text: 'A jade-green organza gown with tonal embroidery and a flowing dupatta, hand-finished and fully lined.',
  },
  {
    name: 'Saffron Jacquard', fabric: 'Self Jacquard', category: 'luxury-pret', collectionSlug: 'spring-bloom-26', price: 29500,
    images: photos('pret-mustard-embroidered.jpg'),
    sizes: STITCHED, colors: ['Mustard'], stock: 10, isNewArrival: true,
    text: 'Saffron-yellow self jacquard with fine zari detail, finished with a striped dupatta.',
  },
  {
    name: 'Scarlet Chiffon', fabric: 'Chiffon', category: 'luxury-pret', collectionSlug: 'spring-bloom-26', price: 29000,
    images: photos('pret-red-embroidered.jpg'),
    sizes: STITCHED, colors: ['Red'], stock: 6, isFeatured: true,
    text: 'Embroidered chiffon in scarlet red with cutwork detail on a fully lined shirt, with a matching dupatta.',
  },

  // ---------------- FORMALS (the bridal pieces; inquiry on WhatsApp above Rs. 90,000) ----------------
  {
    name: 'Crimson Silk', fabric: 'Pure Raw Silk', category: 'formals', collectionSlug: 'wedding-formals-26', price: 125000,
    images: photos('formal-dpink-embroidered.jpg'),
    sizes: STITCHED, colors: ['Red'], stock: 4, isFeatured: true,
    text: 'A richly embellished crimson raw silk bridal formal with gold zardozi and stonework, finished with a sheer pink net veil.',
  },
  {
    name: 'Marigold Silk', fabric: 'Pure Raw Silk', category: 'formals', collectionSlug: 'wedding-formals-26', price: 165000,
    images: photos('formal-marigold-silk.jpg'),
    sizes: STITCHED, colors: ['Mustard', 'Gold'], stock: 3, isNewArrival: true,
    text: 'Pure raw silk in marigold with zardozi and tilla work on a long jacket-style shirt, with a matching dupatta. Made to order with a three-week lead time.',
  },
  {
    name: 'Lilac Chiffon', fabric: 'Chiffon', category: 'formals', collectionSlug: 'wedding-formals-26', price: 98000,
    images: photos('formal-lilac-embroidered.jpg'),
    sizes: STITCHED, colors: ['Lilac'], stock: 5, isNewArrival: true,
    text: 'Lilac chiffon with silver and crystal embroidery on the bodice, sleeves and the dupatta border.',
  },
  {
    name: 'Peacock Silk', fabric: 'Pure Raw Silk', category: 'formals', collectionSlug: 'wedding-formals-26', price: 240000,
    images: photos('formal-teal-embroidered.jpg'),
    sizes: STITCHED, colors: ['Teal', 'Blue'], stock: 2, isFeatured: true,
    text: 'Our signature bridal couture: peacock-blue raw silk with a heavily embroidered dupatta, hand-finished over 400 hours.',
  },
  {
    name: 'Dove Organza', fabric: 'Organza', category: 'formals', collectionSlug: 'wedding-formals-26', price: 55000,
    images: photos('formal-grey-embroidered.jpg'),
    sizes: STITCHED, colors: ['Grey'], stock: 7,
    text: 'Dove-grey organza with silver threadwork and delicate scalloped borders for evening occasions.',
  },

  // ---------------- WINTER WEAR: stitched suits (full sleeves, modest lengths) and shawls ----------------
  {
    name: 'Taupe Wool', fabric: 'Wool Blend', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 15500,
    images: photos('dress-taupe-wool.jpg'),
    sizes: STITCHED, colors: ['Beige'], stock: 14, isFeatured: true,
    text: 'A stitched wool blend three-piece in warm taupe with a fine embroidered yoke and a matching shawl. Full sleeves and a long, modest length.',
  },
  {
    name: 'Rust Karandi', fabric: 'Cotton Karandi', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 16500,
    images: photos('dress-rust-karandi.jpg'),
    sizes: STITCHED, colors: ['Rust'], stock: 12, isNewArrival: true,
    text: 'A stitched printed karandi three-piece in rich rust with mirror-work embroidery and a matching printed shawl.',
  },
  {
    name: 'Ash Khaddar', fabric: 'Khaddar', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 12500,
    images: photos('unstitched-grey-printed.jpg'),
    sizes: STITCHED, colors: ['Grey'], stock: 18, isBestSeller: true,
    text: 'A full-sleeve printed khaddar shirt in ash grey with straight trousers and a dark dupatta, stitched with a high neckline and a long, modest length.',
  },
  {
    name: 'Onyx Velvet', fabric: 'Velvet', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 28000,
    images: photos('unstitched-black-printed.jpg'),
    sizes: STITCHED, colors: ['Black'], stock: 9, isFeatured: true,
    text: 'A black full-sleeve shirt with embroidered detail, matching trousers and a sheer dupatta: rich, warm and fully covered.',
  },
  {
    name: 'Emerald Wool', fabric: 'Wool Blend', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 17500,
    images: photos('dress-emerald-wool.jpg'),
    sizes: STITCHED, colors: ['Emerald'], stock: 11, isNewArrival: true,
    text: 'A stitched emerald wool blend kameez with tonal thread embroidery on the yoke and cuffs, finished with straight trousers. Full sleeves and a long, modest length.',
  },
  {
    name: 'Teal Khaddar', fabric: 'Khaddar', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 14500,
    images: photos('dress-teal-khaddar.jpg'),
    sizes: STITCHED, colors: ['Teal'], stock: 17,
    text: 'A stitched teal khaddar shirt with a printed panel, straight trousers and a matching printed shawl. Warm, full-sleeve and fully covered.',
  },

  // (shawls are part of Winter Wear too)
  {
    name: 'Ikat Shawl', fabric: 'Wool Blend', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 14500,
    type: 'shawl',
    images: photos('shawl-navy-embroidered.jpg'),
    sizes: FREE, colors: ['Navy', 'Red'], stock: 12, isFeatured: true,
    text: 'A full-size wool blend shawl in a navy and red ikat weave with a finished edge. It drapes over the head and shoulders for full, warm coverage.',
  },
  {
    name: 'Oat Embroidered Shawl', fabric: 'Wool Blend', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 9800,
    type: 'shawl',
    images: photos('shawl-beige-embroidered.jpg'),
    sizes: FREE, colors: ['Beige'], stock: 30, isBestSeller: true,
    text: 'A soft wool blend shawl in oat with tonal embroidery along the edge. It drapes over the head and shoulders for warm, full coverage.',
  },
  {
    name: 'Navy Print Shawl', fabric: 'Wool Blend', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 11500,
    type: 'shawl',
    images: photos('shawl-navy-print.jpg'),
    sizes: FREE, colors: ['Navy'], stock: 22,
    text: 'A generous wool blend shawl in navy with a bold geometric print. Soft, warm and full-size.',
  },
  {
    name: 'Ivory Motif Shawl', fabric: 'Wool Blend', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 12500,
    type: 'shawl',
    images: photos('shawl-ivory-motif.jpg'),
    sizes: FREE, colors: ['Ivory'], stock: 19,
    text: 'An ivory wool blend shawl with large navy motifs and a finished edge. It falls softly over the shoulders and keeps the arms covered.',
  },
  {
    name: 'Midnight Shawl', fabric: 'Wool Blend', category: 'winter-wear', collectionSlug: 'winter-warmth-26', price: 13500,
    type: 'shawl',
    images: photos('shawl-midnight.jpg'),
    sizes: FREE, colors: ['Navy', 'Black'], stock: 16,
    text: 'A midnight wool blend shawl with a fine silver pattern, long enough to wrap twice. Dressy enough for evenings, warm enough for winter days.',
  },

  // ---------------- WINTER ESSENTIALS (sub-category of Winter Wear): ponchos, coats, caps ----------------
  // ponchos
  {
    name: 'Oatmeal Fringe Poncho', fabric: 'Wool Blend', category: 'winter-essentials', collectionSlug: 'winter-warmth-26', price: 8900,
    type: 'poncho',
    images: photos('poncho-oatmeal-fringe.jpg'),
    sizes: PONCHO_SIZES, colors: ['Beige'], stock: 25, isNewArrival: true,
    text: 'A soft oatmeal wool blend poncho with a fringed hem. It falls below the hip and covers the arms completely.',
  },
  {
    name: 'Black Cable Poncho', fabric: 'Knit Wool', category: 'winter-essentials', collectionSlug: 'winter-warmth-26', price: 10500,
    type: 'poncho',
    images: photos('poncho-black-cable.jpg'),
    sizes: PONCHO_SIZES, colors: ['Black'], stock: 20, isBestSeller: true,
    text: 'A black cable-knit poncho with a hood. Thick, warm and cut to cover the shoulders and arms.',
  },
  {
    name: 'Crimson Trim Poncho', fabric: 'Wool Blend', category: 'winter-essentials', collectionSlug: 'winter-warmth-26', price: 11500,
    type: 'poncho',
    images: photos('poncho-crimson-trim.jpg'),
    sizes: PONCHO_SIZES, colors: ['Black', 'Red'], stock: 15,
    text: 'A black wool blend poncho with a high collar and a woven crimson and ivory border. Warm, full coverage and easy to layer.',
  },
  {
    name: 'Charcoal Ikat Poncho', fabric: 'Wool Blend', category: 'winter-essentials', collectionSlug: 'winter-warmth-26', price: 13500,
    type: 'poncho',
    images: photos('poncho-charcoal-ikat.jpg'),
    sizes: PONCHO_SIZES, colors: ['Grey', 'Black'], stock: 13,
    text: 'A wool blend poncho in charcoal and black with a bold ikat motif and a fringed edge.',
  },

  // coats
  {
    name: 'Mocha Long Coat', fabric: 'Wool Blend', category: 'winter-essentials', collectionSlug: 'winter-warmth-26', price: 28900,
    type: 'coat',
    images: photos('coat-mocha-long.jpg'),
    sizes: STITCHED, colors: ['Brown'], stock: 10, isNewArrival: true,
    text: 'A long mocha wool blend coat with a tie belt and a relaxed fit that falls below the knee. Fully lined.',
  },
  {
    name: 'Teal Wool Coat', fabric: 'Wool Blend', category: 'winter-essentials', collectionSlug: 'winter-warmth-26', price: 29800,
    type: 'coat',
    images: photos('coat-teal-wool.jpg'),
    sizes: STITCHED, colors: ['Teal'], stock: 8,
    text: 'A double-breasted teal wool blend coat with a notched collar, cut long for full, warm coverage.',
  },
  {
    name: 'Forest Long Coat', fabric: 'Wool Blend', category: 'winter-essentials', collectionSlug: 'winter-warmth-26', price: 26900,
    type: 'coat',
    images: photos('coat-forest-long.jpg'),
    sizes: STITCHED, colors: ['Green'], stock: 7,
    text: 'A dark forest-green long wool blend coat with a wide collar and a clean, straight cut.',
  },
  {
    name: 'Burgundy Belted Coat', fabric: 'Wool Blend', category: 'winter-essentials', collectionSlug: 'winter-warmth-26', price: 27500,
    type: 'coat',
    images: photos('coat-burgundy-belted.jpg'),
    sizes: STITCHED, colors: ['Maroon'], stock: 9,
    text: 'A burgundy wool blend coat with a wide belt at the waist, cut long to mid-calf.',
  },

  // caps
  {
    name: 'Stone Knit Beanie', fabric: 'Acrylic Wool', category: 'winter-essentials', collectionSlug: 'winter-warmth-26', price: 5200,
    type: 'cap',
    images: photos('cap-stone-beanie.jpg'),
    sizes: FREE, colors: ['Grey'], stock: 60,
    text: 'A soft ribbed beanie in stone grey. Stretchy, warm and easy to wear with a scarf or a shawl.',
  },
  {
    name: 'Black Pompom Cap', fabric: 'Acrylic Wool', category: 'winter-essentials', collectionSlug: 'winter-warmth-26', price: 6400,
    type: 'cap',
    images: photos('cap-black-pompom.jpg'),
    sizes: FREE, colors: ['Black'], stock: 45, isBestSeller: true,
    text: 'A black knitted cap with a pompom and flecks of red and green. Warm and cosy for cold mornings.',
  },
  {
    name: 'Ivory Wool Cap', fabric: 'Wool Blend', category: 'winter-essentials', collectionSlug: 'winter-warmth-26', price: 5600,
    type: 'cap',
    images: photos('cap-ivory-wool.jpg'),
    sizes: FREE, colors: ['Ivory'], stock: 40,
    text: 'An ivory wool cap with a deep folded cuff. Warm, soft and close fitting.',
  },
  {
    name: 'Blush Knit Cap', fabric: 'Acrylic Wool', category: 'winter-essentials', collectionSlug: 'winter-warmth-26', price: 5900,
    type: 'cap',
    images: photos('cap-blush-knit.jpg'),
    sizes: FREE, colors: ['Pink'], stock: 38,
    text: 'A soft blush-pink knitted cap with a ribbed cuff. Light, warm and easy to pair with any coat.',
  },

  // ---------------- SALE (oldPrice shows the original) ----------------
  {
    name: 'Pistachio Lawn', fabric: 'Cotton Lawn', category: 'sale', collectionSlug: 'spring-bloom-26', price: 7200, oldPrice: 9000,
    images: photos('unstitched-green-printed.jpg'),
    sizes: [], colors: ['Mint Green'], stock: 33,
    text: 'Light pistachio-green cotton lawn with a bold printed border and a matching dupatta.',
  },
  {
    name: 'Mosaic Lawn', fabric: 'Cotton Lawn', category: 'sale', collectionSlug: 'spring-bloom-26', price: 6500, oldPrice: 8500,
    images: photos('unstitched-rust-printed.jpg'),
    sizes: [], colors: ['Rust', 'Teal'], stock: 27,
    text: 'A bright mosaic-print cotton lawn two-piece in rust, teal and cream: a shirt and trousers to stitch to your measurements.',
  },
  {
    name: 'Lavender Lawn', fabric: 'Cotton Lawn', category: 'sale', collectionSlug: 'spring-bloom-26', price: 5900, oldPrice: 7500,
    images: photos('unstitched-lilac-printed.jpg'),
    sizes: [], colors: ['Lilac'], stock: 45,
    text: 'Lavender cotton lawn with embroidered detail on the front, a three-piece set with a matching dupatta.',
  },
  {
    name: 'Sky Linen', fabric: 'Linen', category: 'sale', collectionSlug: 'spring-bloom-26', price: 8900, oldPrice: 12000,
    images: photos('pret-blue-printed.jpg'),
    sizes: STITCHED, colors: ['Blue'], stock: 19,
    text: 'A stitched sky-blue linen shirt with an embroidered neckline and trousers. Easy, polished and ready to wear.',
  },
];
