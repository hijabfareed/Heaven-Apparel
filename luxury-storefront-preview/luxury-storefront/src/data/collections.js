// data/collections.js
// PURPOSE: describes HOW products are grouped: seasonal collections, shop
// categories, the home page hero slides, the New Arrivals tabs, the couture
// banner, the Instagram grid and the filter options on the Shop page.
//
// DATA FLOW:
//   products.js   -> each product lists the collection slugs it belongs to
//                    (product.collections) and one category slug (product.category)
//   this file     -> describes each slug (name, banner image, description)
//   Shop.jsx      -> reads the :slug from the URL, finds it here, then filters products
//   Home sections -> import heroSlides, newArrivalTabs, categories, couture, instagramPosts
import { unsplash } from '../utils/images'

// Named photo ids, so the same image can be reused without copy-pasting URLs.
// To use your own photos: put files in /public/images and replace a line with
// e.g. heroBridal: '/images/hero-bridal.jpg'
export const PHOTOS = {
  heroBridal: unsplash('1583391733956-3750e0ff4e8b', 2000),
  heroPret: unsplash('1496747611176-843222e1e57c', 2000),
  heroLuxe: unsplash('1515886657613-9f3515b0c78f', 2000),
  couture: unsplash('1469334031218-e382a71b716b', 2000),
  aboutAtelier: unsplash('1558769132-cb1aea458c5e', 1600),
  aboutRack: unsplash('1490481651871-ab68de25d43d', 1600),
  store: unsplash('1441986300917-64674bd600d8', 1600),
}

// Seasonal / editorial collections. "type" helps Shop.jsx label the page.
export const collections = [
  {
    slug: 'kehkashan',
    name: "Kehkashan '26",
    type: 'collection',
    tagline: 'Bridals & Formals',
    description:
      'Kehkashan means "galaxy". Hand-embellished organza, raw silk and chiffon, finished with mukesh, dabka and pearl work for the wedding season.',
    image: PHOTOS.heroBridal,
  },
  {
    slug: 'wild-bloom',
    name: "Wild Bloom '26",
    type: 'collection',
    tagline: 'Casual Pret',
    description:
      'Easy everyday silhouettes in cotton lawn and self jacquard, printed with hand-painted florals in sunny, juicy colours.',
    image: PHOTOS.heroPret,
  },
  {
    slug: 'luxe-pret',
    name: "Luxe Pret '26",
    type: 'collection',
    tagline: 'Luxury Pret',
    description:
      'Fluid raw silk and viscose silk kaftans and shirts for dinners, dholkis and every evening in between.',
    image: PHOTOS.heroLuxe,
  },
  {
    slug: 'sale',
    name: 'Sale 2024',
    type: 'collection',
    tagline: 'Lawn & Jacquard',
    description: 'Last season favourites in lawn and jacquard, now 20% off. Pay in 3 easy installments.',
    image: unsplash('1483985988355-763728e1935b', 1600),
  },
  {
    slug: 'zc-couture',
    name: 'ZC Couture',
    type: 'collection',
    tagline: 'Made to order',
    description:
      'Our atelier line. Each couture piece is cut to your measurements and embellished by hand over several weeks.',
    image: PHOTOS.couture,
  },
  {
    slug: 'zc-spotted',
    name: 'ZC Spotted',
    type: 'collection',
    tagline: 'As seen on',
    description: 'The pieces our muses were spotted in this season.',
    image: unsplash('1509631179647-0177331693ae', 1600),
  },
]

// Shop-by-category grid on the home page (and category pages like /collections/formals).
export const categories = [
  { slug: 'unstitched', name: 'Unstitched', image: unsplash('1445205170230-053b83016050', 900) },
  { slug: 'casual-pret', name: 'Casual Pret', image: unsplash('1485968579580-b6d095142e6e', 900) },
  { slug: 'luxury-pret', name: 'Luxury Pret', image: unsplash('1539109136881-3be0616acf4b', 900) },
  { slug: 'semi-formals', name: 'Semi Formals', image: unsplash('1529139574466-a303027c1d8b', 900) },
  { slug: 'formals', name: 'Formals', image: unsplash('1595777457583-95e059d581b8', 900) },
  { slug: 'bridals', name: 'Bridals', image: unsplash('1610030469983-98e550d6193c', 900) },
]

// Hero slider on the home page: 4 slides that fade in one after another.
// script   -> the collection name in handwritten (script) type
// subtitle -> the small spaced-out line under it
// cta      -> the large call to action ("Shop Now")
// align    -> which side of the photo the text sits on ('left' or 'right')
export const heroSlides = [
  {
    script: 'Kehkashan',
    subtitle: 'Bridal & Formals',
    cta: 'Shop Now',
    to: '/collections/kehkashan',
    image: PHOTOS.heroBridal,
    align: 'left',
  },
  {
    script: 'Wild Bloom',
    subtitle: 'Casual Pret 2026',
    cta: 'Shop Now',
    to: '/collections/wild-bloom',
    image: PHOTOS.heroPret,
    align: 'right',
  },
  {
    script: 'Luxe Pret',
    subtitle: 'Luxury Pret 2026',
    cta: 'Shop Now',
    to: '/collections/luxe-pret',
    image: PHOTOS.heroLuxe,
    align: 'left',
  },
  {
    script: 'Couture',
    subtitle: 'Made to Order',
    cta: 'Book Now',
    to: '/collections/zc-couture',
    image: PHOTOS.couture,
    align: 'right',
  },
]

// Tabs in the "New Arrivals" section. Each tab shows products from one collection.
// "Summer Edition" has no collection of its own in the brief, so it shows the
// Luxe Pret '26 pieces. Point it at another slug whenever you like.
export const newArrivalTabs = [
  { label: 'Kehkashan', collection: 'kehkashan' },
  { label: 'Wild Bloom', collection: 'wild-bloom' },
  { label: 'Summer Edition', collection: 'luxe-pret' },
]

// Full-width ZC Couture promo banner on the home page.
export const couture = {
  eyebrow: 'The Atelier',
  title: 'ZC Couture',
  text: 'Made-to-measure bridals, hand embellished in our Karachi atelier. Book a private appointment with our stylists.',
  cta: 'Shop Now',
  to: '/collections/zc-couture',
  image: PHOTOS.couture,
}

// Instagram-style grid. "video: true" shows a play icon over the tile.
export const instagramPosts = [
  { id: 1, image: unsplash('1487222477894-8943e31ef7b2', 700), video: true, caption: 'Behind the scenes at the Kehkashan shoot' },
  { id: 2, image: unsplash('1496747611176-843222e1e57c', 700), video: false, caption: 'Wild Bloom in the garden' },
  { id: 3, image: unsplash('1515886657613-9f3515b0c78f', 700), video: false, caption: 'Luxe Pret, styled three ways' },
  { id: 4, image: unsplash('1558769132-cb1aea458c5e', 700), video: true, caption: 'Inside the atelier' },
  { id: 5, image: unsplash('1539109136881-3be0616acf4b', 700), video: false, caption: 'Our muse in Midnight Dahlia' },
  { id: 6, image: unsplash('1469334031218-e382a71b716b', 700), video: true, caption: 'Couture fittings' },
]

// Price ranges for the Shop filter. "max: Infinity" means no upper limit.
export const priceRanges = [
  { id: 'under-20k', label: 'Under Rs. 20,000', min: 0, max: 20000 },
  { id: '20k-100k', label: 'Rs. 20,000 - 100,000', min: 20000, max: 100000 },
  { id: '100k-250k', label: 'Rs. 100,000 - 250,000', min: 100000, max: 250000 },
  { id: 'over-250k', label: 'Over Rs. 250,000', min: 250000, max: Infinity },
]

// Sort options for the Shop page dropdown.
export const sortOptions = [
  { id: 'newest', label: 'Newest' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
]

// Find a collection OR a category by slug. Returns undefined if neither matches.
// Array.find() returns the FIRST item for which the callback returns true.
export function findGroup(slug) {
  return collections.find((c) => c.slug === slug) || categories.find((c) => c.slug === slug)
}

// Readable category name for a slug: 'casual-pret' -> 'Casual Pret'.
export function categoryName(slug) {
  return categories.find((c) => c.slug === slug)?.name ?? slug
}
