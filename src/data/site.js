// Site-wide settings in ONE place.
// Change a value here and every page that uses it updates.
// All contact details below are PLACEHOLDERS: replace them with the client's real ones.

export const site = {
  name: 'Heaven Apparel',
  tagline: "Women's fabric and clothing",
  whatsapp: '923000000000', // international format, no + or spaces
  whatsappDisplay: '+92 300 0000000',
  email: 'hello@heavenapparel.example',
  hours: 'Monday to Saturday, 10 am to 8 pm',
}

// Delivery rules. The cart drawer's progress bar and the checkout total both read these.
export const shipping = {
  freeOver: 3000,
  fee: 250,
}

// Navigation. `sub` items create the dropdown under a top-level link.
// Every `to` is a normal URL: the Shop page reads the query string (?cat=...) to filter.
export const nav = [
  { label: 'New arrivals', to: '/shop?sort=new' },
  {
    label: 'Unstitched',
    to: '/shop?cat=unstitched',
    sub: [
      { label: 'Embroidered', to: '/shop?cat=unstitched&work=Embroidered' },
      { label: 'Printed', to: '/shop?cat=unstitched&work=Printed' },
      { label: 'Printed and embroidered', to: '/shop?cat=unstitched&work=Printed%20%26%20Embroidered' },
      { label: '1 piece', to: '/shop?cat=unstitched&pieces=1' },
      { label: '2 piece', to: '/shop?cat=unstitched&pieces=2' },
      { label: '3 piece', to: '/shop?cat=unstitched&pieces=3' },
    ],
  },
  {
    label: 'Ready to wear',
    to: '/shop?cat=pret',
    sub: [
      { label: 'Embroidered', to: '/shop?cat=pret&work=Embroidered' },
      { label: 'Printed', to: '/shop?cat=pret&work=Printed' },
      { label: 'Solid', to: '/shop?cat=pret&work=Solid' },
      { label: 'Trousers', to: '/shop?cat=bottom' },
    ],
  },
  { label: 'Formal', to: '/shop?cat=formal' },
  {
    label: 'Shawls',
    to: '/shop?cat=shawl',
    sub: [
      { label: 'Wool and pashmina', to: '/shop?cat=shawl&fabric=wool' },
      { label: 'Karandi and lawn', to: '/shop?cat=shawl&fabric=karandi,lawn' },
    ],
  },
  {
    label: 'Sale',
    to: '/shop?sale=1',
    sub: [
      { label: 'Up to 40% off', to: '/shop?sale=1&sort=discount' },
      { label: 'Unstitched on sale', to: '/shop?sale=1&cat=unstitched' },
      { label: 'Ready to wear on sale', to: '/shop?sale=1&cat=pret' },
      { label: 'Formal on sale', to: '/shop?sale=1&cat=formal' },
      { label: 'Shawls on sale', to: '/shop?sale=1&cat=shawl' },
    ],
  },
]

// Slides in the home page hero. `photo` is an Unsplash photo id (free to use
// under the Unsplash licence); replace them with the brand's own campaign shots.
// `align` puts the text on the left or right, away from the model.
// `focus` is the part of the photo to keep in view when a phone crops it.
// Photos: bridal by Naeem Ad, the other two by Muneeb Malhotra, on unsplash.com.
export const heroSlides = [
  {
    id: 'formal',
    photo: 'photo-1750164871195-e7d59d2ebd98',
    alt: 'A bride in a red and gold embroidered bridal outfit at sunset',
    focus: '35% 30%',
    title: 'Noor-e-Shaam',
    sub: 'Bridal & Formals',
    to: '/shop?cat=formal',
    align: 'right',
  },
  {
    id: 'unstitched',
    photo: 'photo-1773439878067-4cdadc0b1124',
    alt: 'A woman in a royal blue embroidered suit with a beige shawl',
    focus: '62% 30%',
    title: 'Winter Tales',
    sub: 'Embroidered unstitched',
    to: '/shop?cat=unstitched',
    align: 'left',
  },
  {
    id: 'pret',
    photo: 'photo-1773439878124-62c684385ab4',
    alt: 'A woman in a magenta embroidered kurta with a matching dupatta',
    focus: '57% 30%',
    title: 'Gulnaar',
    sub: 'Ready to wear',
    to: '/shop?cat=pret',
    align: 'left',
  },
]

// The five bolts in the home page collections section. `swatch` is a tiny fake product
// that tells the fabric drawing which colour and print to use.
export const bolts = [
  {
    id: 'unstitched',
    title: 'Unstitched',
    line: 'Cloth by the suit, for your own tailor.',
    to: '/shop?cat=unstitched',
    swatch: { id: 'bolt-unstitched', work: 'Embroidered', color: 'navy', category: 'unstitched' },
  },
  {
    id: 'pret',
    title: 'Ready to wear',
    line: 'Stitched and ready for tomorrow.',
    to: '/shop?cat=pret',
    swatch: { id: 'bolt-pret', work: 'Printed', color: 'rust', category: 'pret' },
  },
  {
    id: 'formal',
    title: 'Formal',
    line: 'Chiffon and embellishment for the evening.',
    to: '/shop?cat=formal',
    swatch: { id: 'bolt-formal', work: 'Embroidered', color: 'dpink', category: 'formal' },
  },
  {
    id: 'shawl',
    title: 'Shawls',
    line: 'Wool, pashmina and karandi for the cold months.',
    to: '/shop?cat=shawl',
    swatch: { id: 'bolt-shawl', work: 'Plain', color: 'maroon', category: 'shawl' },
  },
  {
    id: 'sale',
    title: 'Sale',
    line: 'Up to 40% off winter and summer cloth.',
    to: '/shop?sale=1',
    swatch: { id: 'bolt-sale', work: 'Printed', color: 'mustard', category: 'unstitched' },
  },
]
