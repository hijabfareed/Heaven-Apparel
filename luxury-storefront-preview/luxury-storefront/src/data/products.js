// data/products.js
// PURPOSE: the single source of truth for every product in the store.
// Pages and components NEVER hard-code products; they import the "products"
// array from here and filter / sort / map over it.
//
// DATA FLOW:
//   products.js --(import)--> Home sections, Shop, Product, Search, Wishlist, Cart
//   CartContext and WishlistContext only store product SLUGS (plus size/qty),
//   then look the full product up here with getProductBySlug(). This keeps
//   localStorage small and means a price change here shows up everywhere.
//
// PRODUCT SHAPE (every object ends up with these fields):
//   id, slug, name, fabric, category, collections[], price (number or null),
//   compareAtPrice (old price, only on sale items), sizes[], images[2+],
//   installments (true = show "Pay in 3"), addedOn (date, used for "Newest" sort),
//   description, details[]
import { unsplash } from '../utils/images'

// ---------- Photo pool ----------
// Placeholder fashion photos from Unsplash (free to use under the Unsplash License).
// Each product gets a main photo + a hover photo from this pool.
// Replace any id, or swap in a local file like '/images/products/masaya-1.jpg'.
const POOL = [
  '1583391733956-3750e0ff4e8b',
  '1610030469983-98e550d6193c',
  '1595777457583-95e059d581b8',
  '1469334031218-e382a71b716b',
  '1539109136881-3be0616acf4b',
  '1496747611176-843222e1e57c',
  '1515886657613-9f3515b0c78f',
  '1509631179647-0177331693ae',
  '1529139574466-a303027c1d8b',
  '1485968579580-b6d095142e6e',
  '1487222477894-8943e31ef7b2',
  '1525507119028-ed4c629a60a3',
  '1572804013309-59a88b7e92f1',
  '1566174053879-31528523f8ae',
  '1594633312681-425c7b97ccd1',
  '1434389677669-e08b4cac3105',
]

// Pick photos from the pool. "start" chooses where to begin; % (remainder)
// wraps around to the beginning when we run past the end of the array.
function photos(start, count = 3) {
  // Array.from({ length: n }, fn) builds an array of n items by calling fn(_, index).
  return Array.from({ length: count }, (_, i) => unsplash(POOL[(start + i) % POOL.length], 900))
}

// Turn "Blackberry Kiss" into "blackberry-kiss" for clean URLs.
function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-') // anything that is not a letter/number becomes "-"
    .replace(/(^-|-$)/g, '') // trim "-" from the start and end
}

// Shared copy reused by many products, so each product row stays short.
const CARE = 'Dry clean only. Steam on low heat. Store in the muslin bag provided.'
const DETAILS = {
  formals: ['Hand-embellished front and sleeves', 'Includes shirt, lehenga or trouser and dupatta', 'Made to order: ships in 4 to 6 weeks', CARE],
  bridals: ['Fully hand-embellished couture piece', 'Includes a consultation with our bridal stylist', 'Made to measure: ships in 8 to 10 weeks', CARE],
  'casual-pret': ['Stitched 2-piece: shirt and trouser', 'Relaxed fit, true to size', 'Ships in 3 to 5 working days', 'Gentle hand wash in cold water'],
  'luxury-pret': ['Stitched luxury pret', 'Fluid relaxed fit with side slits', 'Ships in 5 to 7 working days', CARE],
  'semi-formals': ['Stitched semi-formal 3-piece', 'Light embellishment on neckline and hem', 'Ships in 7 to 10 working days', CARE],
  unstitched: ['Unstitched 3-piece: shirt, dupatta and trouser fabric', 'Shirt 3 m, dupatta 2.5 m, trouser 2.5 m', 'Ships in 3 to 5 working days', 'Gentle hand wash in cold water'],
}

// Fill in the repeated fields so each product row below only lists what is unique.
// The "...rest" spread copies every property we passed in onto the new object.
let nextId = 1
function product({ name, category, photoStart = 0, ...rest }) {
  return {
    id: nextId++,
    slug: slugify(name),
    name,
    category,
    images: photos(photoStart),
    compareAtPrice: null,
    installments: false,
    details: DETAILS[category],
    ...rest,
  }
}

// ---------- The catalogue ----------
export const products = [
  // ===== Kehkashan '26 : Formals & Bridals =====
  product({
    name: 'Masaya', fabric: 'Pure Organza', category: 'formals', collections: ['kehkashan', 'zc-couture'],
    price: null, sizes: ['XS', 'S', 'M', 'L'], addedOn: '2026-10-01', photoStart: 0,
    description: 'An ivory organza ensemble scattered with tonal sequins and seed pearls, paired with a scalloped dupatta.',
  }),
  product({
    name: 'Amethyste', fabric: 'Pure Raw Silk', category: 'formals', collections: ['kehkashan', 'zc-couture'],
    price: null, sizes: ['XS', 'S', 'M', 'L'], addedOn: '2026-09-29', photoStart: 1,
    description: 'Deep amethyst raw silk with antique gold zardozi on the yoke and a hand-cut organza dupatta.',
  }),
  product({
    name: 'Mahera', fabric: 'Chiffon', category: 'formals', collections: ['kehkashan'],
    price: 245000, sizes: ['XS', 'S', 'M', 'L'], addedOn: '2026-09-27', photoStart: 2,
    description: 'A blush chiffon peshwas with resham florals and a delicate dabka border.',
  }),
  product({
    name: 'Emeralde', fabric: 'Mukesh Work On Chiffon', category: 'formals', collections: ['kehkashan', 'zc-couture'],
    price: 325000, sizes: ['S', 'M', 'L'], addedOn: '2026-09-25', photoStart: 3,
    description: 'Emerald chiffon covered in shimmering mukesh work, finished with a heavily embellished neckline.',
  }),
  product({
    name: 'Rangrez', fabric: 'Pure Raw Silk', category: 'bridals', collections: ['kehkashan', 'zc-couture'],
    price: null, sizes: ['Made to Measure'], addedOn: '2026-09-30', photoStart: 4,
    description: 'Our signature bridal in vermilion raw silk with a fully embellished lehenga and double dupatta.',
  }),

  // ===== Wild Bloom '26 : Casual Pret =====
  product({
    name: 'Clementine', fabric: 'Self Jacquard', category: 'casual-pret', collections: ['wild-bloom'],
    price: 19500, sizes: ['L'], addedOn: '2026-10-05', photoStart: 5,
    description: 'A tangerine self jacquard kurta with hand-painted blossoms and straight trousers.',
  }),
  product({
    name: 'Poppy', fabric: 'Cotton Lawn', category: 'casual-pret', collections: ['wild-bloom'],
    price: 14500, sizes: ['XS', 'S', 'M'], addedOn: '2026-10-04', photoStart: 6,
    description: 'Breezy cotton lawn printed with red poppies, finished with lace trims.',
  }),
  product({
    name: 'Crush', fabric: 'Cotton Lawn', category: 'casual-pret', collections: ['wild-bloom'],
    price: 14500, sizes: ['S', 'L'], addedOn: '2026-10-03', photoStart: 7,
    description: 'A crushed-berry lawn shirt with pintucks on the yoke and matching cigarette pants.',
  }),
  product({
    name: 'Blackberry Kiss', fabric: 'Self Jacquard', category: 'casual-pret', collections: ['wild-bloom'],
    price: 19500, sizes: ['M', 'L'], addedOn: '2026-10-02', photoStart: 8,
    description: 'Inky purple jacquard with a tonal floral weave and a scalloped hem.',
  }),
  product({
    name: 'Serenade', fabric: 'Cotton Lawn', category: 'casual-pret', collections: ['wild-bloom'],
    price: 14500, sizes: ['M', 'L'], addedOn: '2026-10-01', photoStart: 9,
    description: 'Soft sky-blue lawn with white chikankari-inspired print and a tie-up neckline.',
  }),

  // ===== Luxe Pret '26 : Luxury Pret =====
  product({
    name: 'Jade Mystique', fabric: 'Pure Raw Silk', category: 'luxury-pret', collections: ['luxe-pret'],
    price: 95000, sizes: ['XS', 'S', 'M', 'L'], addedOn: '2026-09-22', photoStart: 10,
    description: 'Jade raw silk shirt with hand-embroidered cuffs and a matching tulip shalwar.',
  }),
  product({
    name: 'Midnight Dahlia', fabric: 'Viscose Silk', category: 'luxury-pret', collections: ['luxe-pret'],
    price: 85000, sizes: ['XS', 'S', 'M', 'L'], addedOn: '2026-09-21', photoStart: 11,
    description: 'Midnight navy viscose silk printed with oversized dahlias and edged in velvet piping.',
  }),
  product({
    name: 'Mocha Reverie Kaftan', fabric: 'Pure Raw Silk', category: 'luxury-pret', collections: ['luxe-pret'],
    price: 69500, sizes: ['S', 'M', 'L'], addedOn: '2026-09-20', photoStart: 12,
    description: 'A flowing mocha kaftan in raw silk with a gold-thread neckline.',
  }),
  product({
    name: 'Powder Serene', fabric: 'Viscose Silk', category: 'luxury-pret', collections: ['luxe-pret'],
    price: 85000, sizes: ['XS', 'S', 'M'], addedOn: '2026-09-19', photoStart: 13,
    description: 'Powder-blue viscose silk co-ord with pearl buttons and wide-leg pants.',
  }),
  product({
    name: 'Citron Kaftan', fabric: 'Viscose Raw Silk', category: 'luxury-pret', collections: ['luxe-pret'],
    price: 63000, sizes: ['S', 'M', 'L'], addedOn: '2026-09-18', photoStart: 14,
    description: 'Citron yellow kaftan with mirror work along the sleeves.',
  }),

  // ===== Sale 2024 : Lawn & Jacquard (was 19,950, now 15,960) =====
  // map() turns each [name, fabric] pair into a full product object.
  ...[
    ['Erin - 11', 'Lawn'],
    ['Nour - 09', 'Jacquard'],
    ['Esme - 02', 'Lawn'],
    ['Bria - 15', 'Jacquard'],
    ['Dune - 12', 'Lawn'],
    ['Ilsa - 14', 'Jacquard'],
    ['Kyra - 04', 'Lawn'],
    ['Fia - 03', 'Jacquard'],
  ].map(([name, fabric], index) =>
    product({
      name,
      fabric,
      category: 'unstitched',
      collections: ['sale'],
      price: 15960,
      compareAtPrice: 19950,
      installments: true,
      sizes: ['Unstitched'],
      addedOn: `2024-06-${String(20 - index).padStart(2, '0')}`,
      photoStart: index + 3,
      description: `${fabric} 3-piece from last season's summer edit, printed in-house and finished with an embroidered neckline patch.`,
    }),
  ),

  // ===== ZC Spotted =====
  product({
    name: 'Eden Long Shirt', fabric: 'Cotton Net', category: 'semi-formals', collections: ['zc-spotted'],
    price: 39500, sizes: ['XS', 'S', 'M', 'L'], addedOn: '2026-09-15', photoStart: 15,
    description: 'A sheer cotton-net long shirt with threadwork vines, worn over a silk slip.',
  }),
  product({
    name: 'Afrozah', fabric: 'Pure Raw Silk', category: 'bridals', collections: ['zc-spotted', 'zc-couture'],
    price: 275000, sizes: ['Made to Measure'], addedOn: '2026-09-14', photoStart: 1,
    description: 'Rose-gold raw silk bridal with tilla and pearl work, as worn at a Lahore mehndi.',
  }),
  product({
    name: 'Emerald Muse', fabric: 'Viscose Silk', category: 'semi-formals', collections: ['zc-spotted'],
    price: 79000, sizes: ['S', 'M', 'L'], addedOn: '2026-09-13', photoStart: 3,
    description: 'An emerald viscose silk angrakha with a gota-trimmed dupatta.',
  }),
  product({
    name: 'Resham', fabric: 'Pure Silk', category: 'formals', collections: ['zc-spotted', 'zc-couture'],
    price: null, sizes: ['XS', 'S', 'M', 'L'], addedOn: '2026-09-12', photoStart: 0,
    description: 'Champagne silk formal with resham embroidery that catches the light as you move.',
  }),
  product({
    name: 'Mareena', fabric: 'Chiffon', category: 'semi-formals', collections: ['zc-spotted'],
    price: 175000, sizes: ['S', 'M', 'L'], addedOn: '2026-09-11', photoStart: 2,
    description: 'A sea-glass chiffon gown with crystal-dusted sleeves.',
  }),
  product({
    name: 'Zelia', fabric: 'Pure Organza', category: 'bridals', collections: ['zc-spotted', 'zc-couture'],
    price: null, sizes: ['Made to Measure'], addedOn: '2026-09-10', photoStart: 4,
    description: 'An ethereal blush organza bridal with 3D florals and a cathedral-length dupatta.',
  }),
]

// ---------- Helper lookups (used by pages and contexts) ----------

// Find one product by its URL slug. Array.find() stops at the first match.
export function getProductBySlug(slug) {
  return products.find((p) => p.slug === slug)
}

// All products in a collection. filter() keeps every item where the test is true;
// includes() checks whether an array contains a value.
export function getProductsByCollection(collectionSlug) {
  return products.filter((p) => p.collections.includes(collectionSlug))
}

// Is this product on sale? (has an old price higher than the current one)
export function isOnSale(product) {
  return Boolean(product.compareAtPrice && product.price && product.compareAtPrice > product.price)
}

// Related products: same category first, then same collection, excluding itself.
export function getRelatedProducts(product, limit = 4) {
  const sameCategory = products.filter((p) => p.category === product.category && p.id !== product.id)
  const sameCollection = products.filter(
    (p) => p.id !== product.id && p.category !== product.category && p.collections.some((c) => product.collections.includes(c)),
  )
  // Spread both arrays into one, then slice() keeps only the first "limit" items.
  return [...sameCategory, ...sameCollection].slice(0, limit)
}

// The list of unique fabrics for the Shop filter.
// map() pulls out each fabric, new Set() removes duplicates, sort() orders A-Z.
export const allFabrics = [...new Set(products.map((p) => p.fabric))].sort()

// The list of unique sizes, kept in a sensible order (not alphabetical).
const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'Made to Measure', 'Unstitched']
export const allSizes = SIZE_ORDER.filter((size) => products.some((p) => p.sizes.includes(size)))
