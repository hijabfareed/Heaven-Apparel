// ============================================================
// PRODUCT DATA: the single source of truth for the whole store.
// ============================================================
// Pages never hard-code a product. They import `products` from here and
// map over it. To add a product you add ONE row to `rows` below and the
// shop, filters, search, cart and product page all pick it up automatically.
//
// All products are SAMPLE data. Replace `rows` with a fetch() from the real
// backend or API when it exists: the rest of the app won't need to change.

export const categories = [
  { id: 'unstitched', label: 'Unstitched' },
  { id: 'pret', label: 'Ready to wear' },
  { id: 'formal', label: 'Formal' },
  { id: 'shawl', label: 'Shawls' },
  { id: 'bottom', label: 'Trousers' },
]

export const workTypes = ['Embroidered', 'Printed', 'Printed & Embroidered', 'Solid', 'Plain']

// The fabric guide on the home page and the filters both read this list.
// warmth: 1 (very light) to 5 (very warm)
export const fabrics = [
  {
    id: 'karandi',
    label: 'Cotton Karandi',
    short: 'Karandi',
    warmth: 4,
    weight: 'Medium to heavy',
    season: 'Late autumn to winter',
    feel: 'Slightly crisp with a textured surface. Holds heavy embroidery without sagging.',
    best: 'Embroidered suits and statement shawls',
    care: 'Dry clean, or gentle cold wash for plain pieces.',
  },
  {
    id: 'khaddar',
    label: 'Slub Khaddar',
    short: 'Khaddar',
    warmth: 3,
    weight: 'Medium',
    season: 'Autumn to winter',
    feel: 'Soft, slightly uneven yarn with a natural, handwoven look.',
    best: 'Everyday printed suits',
    care: 'Cold machine wash inside out. Dry in the shade.',
  },
  {
    id: 'linen',
    label: 'Linen',
    short: 'Linen',
    warmth: 3,
    weight: 'Medium',
    season: 'Autumn to winter',
    feel: 'Breathable and structured. It softens with every wash.',
    best: 'Printed suits that need to hold their shape',
    care: 'Cold wash. Iron while slightly damp.',
  },
  {
    id: 'wool',
    label: 'Wool',
    short: 'Wool and pashmina',
    warmth: 5,
    weight: 'Heavy',
    season: 'Deep winter',
    feel: 'Dense, soft and warm. The first thing to reach for in December.',
    best: 'Shawls and stolers',
    care: 'Dry clean only. Store folded, never hung.',
  },
  {
    id: 'lawn',
    label: 'Lawn',
    short: 'Lawn',
    warmth: 1,
    weight: 'Light',
    season: 'Spring and summer',
    feel: 'Fine, airy cotton that stays cool in the heat.',
    best: 'Printed summer suits',
    care: 'Cold hand wash or gentle machine cycle.',
  },
  {
    id: 'chiffon',
    label: 'Chiffon',
    short: 'Chiffon',
    warmth: 1,
    weight: 'Very light',
    season: 'All year, indoors',
    feel: 'Sheer and fluid with a soft drape. Made for embellishment.',
    best: 'Formal and wedding wear',
    care: 'Dry clean only.',
  },
]
export const fabricById = Object.fromEntries(fabrics.map((f) => [f.id, f]))

// Colour key -> display name + hex. Products store only the key.
export const colors = {
  mustard: { name: 'Mustard', hex: '#C9962B' },
  lime: { name: 'Lime', hex: '#B7C23A' },
  beige: { name: 'Beige', hex: '#D9C7A5' },
  yellow: { name: 'Yellow', hex: '#E8C547' },
  teal: { name: 'Teal', hex: '#1F7A7A' },
  olive: { name: 'Olive', hex: '#6B7035' },
  pink: { name: 'Pink', hex: '#E58BA3' },
  dpink: { name: 'Deep pink', hex: '#B5476B' },
  navy: { name: 'Navy', hex: '#1E2B5C' },
  green: { name: 'Green', hex: '#2F7D57' },
  lgreen: { name: 'Light green', hex: '#9CCB8C' },
  grey: { name: 'Grey', hex: '#8A8F98' },
  brown: { name: 'Brown', hex: '#7A5236' },
  rust: { name: 'Rust', hex: '#B4532A' },
  black: { name: 'Black', hex: '#1B1B1F' },
  white: { name: 'White', hex: '#F4F2EE' },
  blue: { name: 'Blue', hex: '#3C6FB6' },
  purple: { name: 'Purple', hex: '#6B3FA0' },
  lilac: { name: 'Lilac', hex: '#B9A3DC' },
  maroon: { name: 'Maroon', hex: '#7A1F33' },
  red: { name: 'Red', hex: '#C0392B' },
}

// Size chart for stitched (ready to wear) pieces, in inches.
// The product page's size picker and size chart both read this.
export const sizes = [
  { size: 'XS', chest: 17, waist: 15.5, hip: 19, length: 40 },
  { size: 'S', chest: 18, waist: 16.5, hip: 20, length: 41 },
  { size: 'M', chest: 19.5, waist: 18, hip: 21.5, length: 42 },
  { size: 'L', chest: 21, waist: 19.5, hip: 23, length: 43 },
  { size: 'XL', chest: 23, waist: 21.5, hip: 25, length: 44 },
]

// One row per product:
// [category, fabricId, work, pieces, colorKey, price (before discount, Rs.), discount %, photo, photo focus]
// `photo` is a file in public/assets/products/ (see public/assets/CREDITS.md).
// `photo focus` is optional: which part of the photo to keep when the card crops it.
const rows = [
  ['unstitched', 'karandi', 'Embroidered', 3, 'yellow', 11500, 0, 'unstitched-mustard-embroidered.jpg'],
  ['unstitched', 'khaddar', 'Embroidered', 3, 'yellow', 11500, 0, 'unstitched-yellow-embroidered.jpg'],
  ['unstitched', 'karandi', 'Embroidered', 3, 'beige', 12500, 0, 'unstitched-beige-embroidered.jpg'],
  ['unstitched', 'karandi', 'Embroidered', 2, 'navy', 7800, 0, 'unstitched-navy-embroidered.jpg'],
  ['unstitched', 'karandi', 'Embroidered', 3, 'teal', 12900, 0, 'unstitched-teal-embroidered.jpg'],
  ['unstitched', 'khaddar', 'Printed', 3, 'green', 5400, 25, 'unstitched-green-printed.jpg'],
  ['unstitched', 'khaddar', 'Printed', 2, 'rust', 4900, 30, 'unstitched-rust-printed.jpg'],
  ['unstitched', 'khaddar', 'Printed', 1, 'grey', 1800, 25, 'unstitched-grey-printed.jpg'],
  ['unstitched', 'linen', 'Printed', 2, 'black', 4400, 40, 'unstitched-black-printed.jpg'],
  ['unstitched', 'linen', 'Printed', 3, 'pink', 7700, 30, 'unstitched-pink-printed.jpg'],
  ['unstitched', 'lawn', 'Printed', 3, 'blue', 6400, 20, 'unstitched-blue-printed.jpg'],
  ['unstitched', 'lawn', 'Embroidered', 3, 'purple', 11400, 20, 'unstitched-purple-embroidered.jpg'],
  ['unstitched', 'lawn', 'Printed', 2, 'lilac', 5500, 20, 'unstitched-lilac-printed.jpg'],
  ['unstitched', 'khaddar', 'Printed & Embroidered', 3, 'maroon', 8900, 15, 'unstitched-maroon-printed-embroidered.jpg'],
  ['pret', 'khaddar', 'Printed', 3, 'green', 11900, 0, 'pret-green-printed.jpg'],
  ['pret', 'karandi', 'Embroidered', 3, 'mustard', 14500, 0, 'pret-mustard-embroidered.jpg'],
  ['pret', 'karandi', 'Embroidered', 2, 'maroon', 8400, 0, 'pret-maroon-embroidered.jpg'],
  ['pret', 'khaddar', 'Embroidered', 3, 'beige', 12400, 0, 'pret-beige-embroidered.jpg'],
  ['pret', 'khaddar', 'Embroidered', 2, 'red', 10400, 0, 'pret-red-embroidered.jpg'],
  ['pret', 'khaddar', 'Solid', 2, 'pink', 7400, 20, 'pret-pink-solid.jpg'],
  ['pret', 'linen', 'Printed', 2, 'blue', 7200, 30, 'pret-blue-printed.jpg'],
  ['pret', 'karandi', 'Solid', 2, 'lgreen', 7400, 20, 'pret-lgreen-solid.jpg'],
  ['formal', 'chiffon', 'Embroidered', 3, 'dpink', 13900, 20, 'formal-dpink-embroidered.jpg'],
  ['formal', 'chiffon', 'Embroidered', 3, 'mustard', 17900, 20, 'formal-gold-embroidered.jpg'],
  ['formal', 'chiffon', 'Embroidered', 3, 'lilac', 14900, 20, 'formal-lilac-embroidered.jpg'],
  ['formal', 'chiffon', 'Embroidered', 3, 'grey', 13800, 20, 'formal-grey-embroidered.jpg'],
  ['formal', 'chiffon', 'Embroidered', 3, 'teal', 15900, 0, 'formal-teal-embroidered.jpg'],
  ['shawl', 'wool', 'Plain', 1, 'dpink', 4400, 20, 'shawl-dpink-wool.jpg'],
  ['shawl', 'wool', 'Plain', 1, 'grey', 4400, 20, 'shawl-brown-wool.jpg'],
  ['shawl', 'wool', 'Plain', 1, 'rust', 5500, 20, 'shawl-rust-wool.jpg'],
  ['shawl', 'karandi', 'Embroidered', 1, 'beige', 11400, 0, 'shawl-beige-embroidered.jpg', '75% 50%'],
  ['shawl', 'karandi', 'Embroidered', 1, 'navy', 12400, 0, 'shawl-navy-embroidered.jpg'],
  ['shawl', 'lawn', 'Embroidered', 1, 'beige', 4900, 10, 'shawl-white-lawn.jpg'],
  ['shawl', 'lawn', 'Embroidered', 1, 'black', 4400, 10, 'shawl-black-embroidered.jpg'],
  ['bottom', 'khaddar', 'Plain', 1, 'black', 2300, 20, 'trouser-black-plain.jpg', '50% 85%'],
  ['bottom', 'khaddar', 'Plain', 1, 'white', 2300, 20, 'trouser-white-plain.jpg', '50% 90%'],
  ['bottom', 'karandi', 'Embroidered', 1, 'black', 2900, 10, 'trouser-black-embroidered.jpg', '50% 85%'],
]

// Turn a compact row into a full product object the UI can use.
function build(row, index) {
  const [category, fabric, work, pieces, color, price, off, photo, photoFocus] = row
  const f = fabricById[fabric]
  const isSuit = category !== 'shawl' && category !== 'bottom'
  const noun = category === 'shawl' ? 'Shawl' : category === 'bottom' ? 'Trouser' : `${pieces}-Piece`
  const stitched = category === 'pret' || category === 'bottom'

  // What is in the box. Used on the product page and to draw the right number of panels.
  const parts = !isSuit
    ? [{ part: category === 'shawl' ? 'Shawl' : 'Trouser', detail: stitched ? 'Stitched' : '2.5 m' }]
    : [
        { part: 'Shirt', detail: `${stitched ? 'Stitched' : '2.5 m'}, ${work.toLowerCase()}` },
        pieces === 3 && { part: 'Dupatta', detail: `${stitched ? 'Ready' : '2.5 m'}, matching` },
        pieces >= 2 && { part: 'Trouser', detail: `${stitched ? 'Stitched' : '2.5 m'}, plain` },
      ].filter(Boolean)

  const id = `ha-${100 + index}`
  return {
    id,
    sku: `HA${100 + index}-${color.toUpperCase()}`,
    name: `${work} ${f.label} ${noun}`,
    category,
    fabric,
    work,
    pieces,
    color,
    colorName: colors[color].name,
    price, // price before discount
    off, // discount percent (0 = not on sale)
    salePrice: Math.round(price * (1 - off / 100)), // what the customer pays
    isNew: off === 0, // sample rule: full-price items are the new arrivals
    stitched,
    sizes: stitched ? sizes.map((z) => z.size) : [], // only stitched pieces come in sizes
    parts,
    order: index, // keeps the "featured" sort stable
    image: `/assets/products/${photo}`,
    imageFocus: photoFocus ?? '50% 20%', // keep the face and neckline in view
  }
}

export const products = rows.map(build)

// Lookup helpers used by pages
export const getProduct = (id) => products.find((p) => p.id === id)
export const categoryLabel = (id) => categories.find((c) => c.id === id)?.label ?? id
