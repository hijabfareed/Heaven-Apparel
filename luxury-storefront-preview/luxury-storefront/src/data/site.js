// data/site.js
// PURPOSE: everything about the BRAND that is not a product: name, contact
// details, menu links, footer columns, store addresses, FAQs and shipping rules.
// Changing a phone number or adding a store means editing only this file.
//
// DATA FLOW: Header, Footer, Contact, StoreLocator, FAQ, CartDrawer and
// utils/whatsapp.js import from here. Nothing in this file imports React.

export const site = {
  brand: 'Heaven Apparel', // the text wordmark shown in the header and footer
  tagline: 'Luxury Pakistani Couture',
  announcement: 'Kehkashan Bridal & Formals - Shop Now!',
  announcementLink: '/collections/kehkashan',
  email: 'customercare@zainabchottani.com',
  phoneDisplay: '+92 320 1010550',
  phoneLink: '+923201010550',
  whatsappNumber: '923201010550', // digits only, used by utils/whatsapp.js
  hours: 'Mon - Sat, 11:00 am to 8:00 pm (PKT)',
  freeShippingThreshold: 50000, // orders above this ship free (in PKR)
  shippingFee: 500,
  socials: [
    { name: 'Instagram', href: 'https://instagram.com/' },
    { name: 'Facebook', href: 'https://facebook.com/' },
    { name: 'YouTube', href: 'https://youtube.com/' },
    { name: 'TikTok', href: 'https://tiktok.com/' },
  ],
}

// Links at the top of the slide-in menu (MenuDrawer.jsx). The item with
// "mega: true" is skipped there because collections get their own group.
export const mainNav = [
  { label: 'New In', to: '/collections/all' },
  { label: 'Collections', to: '/collections/all', mega: true },
  { label: 'Kehkashan', to: '/collections/kehkashan' },
  { label: 'Luxury Pret', to: '/collections/luxury-pret' },
  { label: 'ZC Couture', to: '/collections/zc-couture' },
  { label: 'Sale', to: '/collections/sale', highlight: true },
]

// Footer link columns. map() over this array renders each column.
export const footerColumns = [
  {
    title: 'Customer Care',
    links: [
      { label: 'Contact Us', to: '/contact' },
      { label: 'Track Your Order', to: '/track-order' },
      { label: 'Returns & Exchanges', to: '/returns' },
      { label: 'FAQs', to: '/faq' },
    ],
  },
  {
    title: 'The Brand',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Store Locator', to: '/store-locator' },
      { label: 'ZC Couture', to: '/collections/zc-couture' },
      { label: 'Wishlist', to: '/wishlist' },
    ],
  },
  {
    title: 'Shop',
    links: [
      { label: 'Bridals', to: '/collections/bridals' },
      { label: 'Formals', to: '/collections/formals' },
      { label: 'Luxury Pret', to: '/collections/luxury-pret' },
      { label: 'Casual Pret', to: '/collections/casual-pret' },
      { label: 'Sale', to: '/collections/sale' },
    ],
  },
]

// Store Locator page data. mapQuery is what we search for on Google Maps.
export const stores = [
  {
    city: 'Karachi',
    name: 'Flagship Atelier',
    address: 'Plot 12-C, Khayaban-e-Shahbaz, DHA Phase VI, Karachi',
    phone: '+92 320 1010550',
    hours: '11:00 am - 9:00 pm',
    mapQuery: 'DHA Phase VI Karachi',
  },
  {
    city: 'Lahore',
    name: 'MM Alam Boutique',
    address: '88-B, MM Alam Road, Gulberg III, Lahore',
    phone: '+92 320 1010550',
    hours: '11:00 am - 9:00 pm',
    mapQuery: 'MM Alam Road Lahore',
  },
  {
    city: 'Islamabad',
    name: 'Centaurus Studio',
    address: 'Level 2, The Centaurus Mall, F-8, Islamabad',
    phone: '+92 320 1010550',
    hours: '12:00 pm - 10:00 pm',
    mapQuery: 'Centaurus Mall Islamabad',
  },
  {
    city: 'Dubai',
    name: 'Bridal Lounge (by appointment)',
    address: 'Gate Avenue, DIFC, Dubai, UAE',
    phone: '+92 320 1010550',
    hours: 'By appointment',
    mapQuery: 'Gate Avenue DIFC Dubai',
  },
]

// FAQ page data, grouped by topic. Rendered with a React-Bootstrap Accordion.
export const faqs = [
  {
    topic: 'Orders & Payment',
    items: [
      {
        q: 'Which payment methods do you accept?',
        a: 'We accept all major debit and credit cards, bank transfer and cash on delivery within Pakistan. Selected sale items can also be paid in 3 interest-free installments.',
      },
      {
        q: 'Why do some pieces say "Inquire on WhatsApp" instead of a price?',
        a: 'Bridal and couture pieces are made to order and priced according to your measurements, embellishment and timeline. Message our stylists on WhatsApp and they will share a personalised quote.',
      },
      {
        q: 'Can I change my order after placing it?',
        a: 'Yes, within 12 hours. Contact customer care with your order number and we will update the size or delivery details.',
      },
    ],
  },
  {
    topic: 'Shipping',
    items: [
      {
        q: 'How long does delivery take?',
        a: 'Ready-to-wear pieces arrive in 3 to 5 working days within Pakistan and 7 to 10 working days internationally. Formals and bridals take 4 to 8 weeks as they are made to order.',
      },
      {
        q: 'Do you ship internationally?',
        a: 'Yes, we ship worldwide with DHL Express. Duties and taxes are calculated at checkout where applicable.',
      },
    ],
  },
  {
    topic: 'Sizing & Care',
    items: [
      {
        q: 'How do I choose my size?',
        a: 'Every product page has a size guide. If you are between sizes, choose the larger one, or ask our team for a made-to-measure option.',
      },
      {
        q: 'How should I care for embellished outfits?',
        a: 'Dry clean only. Store in the muslin garment bag provided, away from direct sunlight and perfume.',
      },
    ],
  },
]

// Size guide shown in a Modal on the product page (measurements in inches).
export const sizeGuide = {
  headers: ['Size', 'Bust', 'Waist', 'Hip', 'Shirt length'],
  rows: [
    ['XS', '32', '27', '36', '40'],
    ['S', '34', '29', '38', '41'],
    ['M', '36', '31', '40', '42'],
    ['L', '39', '34', '43', '43'],
    ['XL', '42', '37', '46', '44'],
  ],
}

// Fake order statuses used by the Track Order page (no backend yet).
export const demoOrders = {
  'HA-10245': { status: 'Out for delivery', step: 3, city: 'Lahore', eta: 'Today by 8 pm' },
  'HA-10198': { status: 'Dispatched', step: 2, city: 'Karachi', eta: 'In 2 working days' },
  'HA-10077': { status: 'Delivered', step: 4, city: 'Islamabad', eta: 'Delivered on 4 Oct' },
}
export const orderSteps = ['Order placed', 'Dispatched', 'Out for delivery', 'Delivered']
