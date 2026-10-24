// ---------------------------------------------------------------------------
// contentDefaults.js
// The ORIGINAL text and images of every editable section of the website. An
// admin can change any of them in Admin > Site content; the changes are saved
// on the server and laid over these defaults (see context/ContentContext.jsx).
// "Reset" in the admin simply deletes the saved changes, so the section shows
// what is written here again.
//
// Each key below is one section; data/contentSchema.js describes the form the
// admin sees for it. Sections that already had a data file (hero slides,
// collections, shipping copy...) are built from it, so nothing is written twice.
// ---------------------------------------------------------------------------
import { heroSlides } from './heroSlides.js';
import { collections } from './collections.js';
import { shippingInfo, returnsInfo, fabricCare, defaultCare } from './productInfo.js';
import {
  brand, contact, announcement, socialLinks, instagramHandle, instagramTiles, menuImages, menuExtras,
} from './site.js';
import { WHATSAPP_NUMBER } from './constants.js';

const instagramUrl = socialLinks.find((s) => s.label === 'Instagram')?.href || '';

export const contentDefaults = {
  // ------------------------------ Home page ------------------------------
  hero: {
    slides: heroSlides.map(({ id, script, caption, to, image, position, align }) => ({ id, script, caption, to, image, position, align })),
    buttonLabel: 'Shop Now',
  },

  features: {
    items: [
      { icon: 'truck', title: 'Free Delivery', text: 'On orders above Rs. 15,000' },
      { icon: 'cash', title: 'Cash on Delivery', text: 'Pay when it arrives, nationwide' },
      { icon: 'exchange', title: '7-Day Exchange', text: 'Easy exchange on unused pieces' },
      { icon: 'whatsapp', title: 'WhatsApp Styling', text: 'Personal help for couture orders' },
    ],
  },

  newArrivals: { eyebrow: 'Just in', title: 'New Arrivals' },

  categories: {
    eyebrow: 'Explore',
    title: 'Shop by Category',
    subtitle: 'From everyday lawn to wedding couture, find your occasion.',
  },

  sale: {
    script: 'Limited time',
    title: 'Sale',
    text: 'Selected favourites at special prices, while stock lasts.',
    buttonLabel: 'Shop the Sale',
    emptyText: 'New offers coming soon.',
  },

  promo: {
    script: 'Wedding season',
    label: 'Bridal & Formals',
    title: 'The Bridal Edit',
    text: 'Hand-embellished formals, made to order and styled with you by our team, from the first fitting to the final dupatta.',
    points: [
      'Made to order in 2 to 3 weeks',
      'Hand-embellished with zardozi and tilla',
      'Personal styling help on WhatsApp',
    ],
    shopLabel: 'Shop Formals',
    consultLabel: 'Book a consultation',
    consultMessage: 'Hello Heaven Apparel, I would like a bridal consultation.',
    image: '/assets/banners/bridal-promo.jpg',
    imageAlt: 'Bridal couture in hand-embellished silk and net',
  },

  spotted: {
    eyebrow: 'Customer favourites',
    title: 'Spotted',
    subtitle: 'Pieces our customers love to wear',
    linkTo: '/category/new-arrivals',
  },

  bestSellers: { eyebrow: 'Most loved', title: 'Best Sellers' },

  instagram: {
    eyebrow: 'Join the family',
    title: 'Follow Us',
    text: 'New arrivals, styling ideas and a peek behind the scenes. Tag us in your Heaven Apparel looks to be featured.',
    buttonLabel: 'Follow on Instagram',
    photos: instagramTiles,
  },

  newsletter: {
    script: 'Stay in touch',
    title: 'Join the Heaven Circle',
    text: 'Be the first to hear about new collections, private sales and styling notes.',
    placeholder: 'Your email address',
    buttonLabel: 'Subscribe',
    note: 'No spam. Unsubscribe at any time.',
    thanks: 'Thank you. You are on the list.',
    image: '/assets/banners/newsletter.jpg',
  },

  popup: {
    enabled: true,
    eyebrow: announcement.eyebrow,
    title: announcement.title,
    text: announcement.text,
    linkLabel: announcement.linkLabel,
    linkTo: announcement.linkTo,
  },

  // --------------------------- Menu, header, footer ----------------------
  site: {
    brandName: brand.name,
    tagline: brand.tagline,
    footerText: 'Hand-finished in Pakistan and delivered to your door.',
    footerDetail: 'Pakistani dresses and modest winter wear, hand-finished in Pakistan and delivered to your door. Pay on delivery, and chat with us on WhatsApp or Instagram for help choosing your size.',
    phone: contact.phone,
    email: contact.email,
    address: contact.address,
    hours: contact.hours,
    whatsapp: WHATSAPP_NUMBER,
    instagramUrl,
    instagramHandle,
  },

  menu: {
    thumbnails: Object.entries(menuImages).map(([slug, image]) => ({ slug, image })),
    quickLinks: menuExtras.map(({ under, label, to, image }) => ({ under, label, to, image })),
  },

  collections: {
    items: collections.map(({ slug, name, tagline }) => ({ slug, name, tagline })),
  },

  // ------------------------------ Information pages ----------------------
  shipping: { title: 'Shipping and Delivery', lines: shippingInfo },
  returns: { title: 'Returns and Exchange', lines: returnsInfo },
  sizeGuide: {
    title: 'Size Guide',
    rows: [
      { size: 'XS', bust: '32', waist: '26', hip: '35' },
      { size: 'S', bust: '34', waist: '28', hip: '37' },
      { size: 'M', bust: '36', waist: '30', hip: '39' },
      { size: 'L', bust: '38', waist: '32', hip: '41' },
      { size: 'XL', bust: '40', waist: '34', hip: '43' },
    ],
  },
  contactPage: { title: 'Contact Us', intro: '' },
  fabricCare: {
    items: Object.entries(fabricCare).map(([fabric, { feel, care }]) => ({ fabric, feel, care })),
    defaultFeel: defaultCare.feel,
    defaultCare: defaultCare.care,
  },
};
