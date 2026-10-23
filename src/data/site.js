// Site-wide settings for Heaven Apparel (Pakistan Luxury Store)
// Matching pk.zainabchottani.com structure, typography, and collections.

export const site = {
  name: 'Heaven Apparel',
  subBrand: 'Haute Couture',
  tagline: "Exclusive & Luxury Clothing Brand",
  whatsapp: '923000000000',
  whatsappDisplay: '+92 300 0000000',
  email: 'care@heavenapparel.pk',
  hours: 'Monday to Saturday, 10:00 AM – 8:00 PM PKT',
  address: 'Fashion Avenue, Gulberg III, Lahore, Pakistan',
  description: "Heaven Apparel's exclusive, classy, and beautiful collections involve all kinds of clothing like new arrivals, unstitched luxury lawn, casual pret, luxury pret, festive formals, and royal bridal couture. Crafted with the finest pure fabrics, intricate zardozi hand embroidery, and contemporary Pakistani silhouettes.",
}

// Delivery rules for Pakistan store
export const shipping = {
  freeOver: 3000,
  fee: 250,
  flatRate: 250,
}

// Navigation matching pk.zainabchottani.com
export const nav = [
  { label: 'New Arrivals', to: '/shop?sort=new' },
  {
    label: 'Unstitched',
    to: '/shop?cat=unstitched',
    sub: [
      { label: 'All Unstitched', to: '/shop?cat=unstitched' },
      { label: 'Embroidered Luxury Lawn', to: '/shop?cat=unstitched&work=Embroidered' },
      { label: 'Printed & Embroidered', to: '/shop?cat=unstitched&work=Printed%20%26%20Embroidered' },
      { label: 'Cotton Karandi & Chiffon', to: '/shop?cat=unstitched&fabric=karandi,chiffon' },
      { label: '3 Piece Suits', to: '/shop?cat=unstitched&pieces=3' },
    ],
  },
  {
    label: 'Casual Pret',
    to: '/shop?cat=pret&work=Solid',
    sub: [
      { label: 'All Casual Pret', to: '/shop?cat=pret' },
      { label: 'Solid Co-ords', to: '/shop?cat=pret&work=Solid' },
      { label: 'Printed Kurtas', to: '/shop?cat=pret&work=Printed' },
      { label: 'Trousers & Bottoms', to: '/shop?cat=bottom' },
    ],
  },
  {
    label: 'Luxury Pret',
    to: '/shop?cat=pret&work=Embroidered',
    sub: [
      { label: 'All Luxury Pret', to: '/shop?cat=pret&work=Embroidered' },
      { label: 'Silk & Raw Silk Sets', to: '/shop?cat=pret&work=Embroidered' },
      { label: 'Kaftans & Tunics', to: '/shop?cat=pret' },
      { label: 'Festive Pret', to: '/shop?cat=pret&work=Embroidered' },
    ],
  },
  {
    label: 'Formals',
    to: '/shop?cat=formal',
    sub: [
      { label: 'All Formals', to: '/shop?cat=formal' },
      { label: 'Semi Formals', to: '/shop?cat=formal' },
      { label: 'Embellished Peshwas', to: '/shop?cat=formal' },
      { label: 'Pure Chiffon & Mukesh', to: '/shop?cat=formal&fabric=chiffon' },
    ],
  },
  {
    label: 'Bridals',
    to: '/shop?cat=formal',
    sub: [
      { label: 'Bespoke Bridal Couture', to: '/shop?cat=formal' },
      { label: 'Barat & Walima Lehengas', to: '/shop?cat=formal' },
      { label: 'Mehndi & Mayun Ensembles', to: '/shop?cat=formal' },
      { label: 'Book Bridal Appointment', to: '/contact' },
    ],
  },
  {
    label: 'Shawls',
    to: '/shop?cat=shawl',
    sub: [
      { label: 'Pure Pashmina & Wool', to: '/shop?cat=shawl&fabric=wool' },
      { label: 'Embroidered Velvet Shawls', to: '/shop?cat=shawl' },
      { label: 'Karandi & Chiffon Wraps', to: '/shop?cat=shawl&fabric=karandi' },
    ],
  },
  {
    label: 'Special Offers',
    to: '/shop?sale=1',
    isSale: true,
    sub: [
      { label: 'Up to 40% Off', to: '/shop?sale=1&sort=discount' },
      { label: 'Unstitched on Sale', to: '/shop?sale=1&cat=unstitched' },
      { label: 'Pret on Sale', to: '/shop?sale=1&cat=pret' },
      { label: 'Formals on Sale', to: '/shop?sale=1&cat=formal' },
    ],
  },
]

// Campaign Hero Slides (pk.zainabchottani.com fashion campaigns)
export const heroSlides = [
  {
    id: 'bridal-couture',
    image: '/assets/hero/bridal-couture.jpg',
    alt: 'Heaven Apparel Kehkashan Bridal Couture Collection',
    focus: '80% 30%',
    eyebrow: 'Heaven Apparel',
    title: 'Kehkashan',
    sub: 'Bridal & Formals',
    cta: 'Shop Now',
    to: '/shop?cat=formal',
    align: 'left',
  },
  {
    id: 'luxury-pret',
    image: '/assets/hero/pret-luxury.jpg',
    alt: 'Heaven Apparel Summer Edition Luxury Pret',
    focus: '25% 30%',
    eyebrow: 'Heaven Apparel',
    title: 'Summer Edition',
    sub: 'Luxury Pret 2026',
    cta: 'Shop Now',
    to: '/shop?cat=pret',
    align: 'right',
  },
  {
    id: 'wild-bloom',
    image: '/assets/hero/festive-luxury.jpg',
    alt: 'Heaven Apparel Wild Bloom Floral Festive Collection',
    focus: '60% 30%',
    eyebrow: 'Heaven Apparel',
    title: 'Wild Bloom',
    sub: 'Festive & Lawn',
    cta: 'Shop Now',
    to: '/shop?cat=unstitched&work=Embroidered',
    align: 'left',
  },
  {
    id: 'heritage-festive',
    image: '/assets/hero/bridal-luxury.jpg',
    alt: 'Heaven Apparel Dastaan-e-Khaas Royal Festive Couture',
    focus: '50% 35%',
    eyebrow: 'Heaven Apparel',
    title: 'Dastaan-e-Khaas',
    sub: 'Royal Festive Couture',
    cta: 'Shop Now',
    to: '/shop?cat=formal',
    align: 'center',
  },
]

// Categories Module (Banners from pk.zainabchottani.com)
export const categoryModules = [
  {
    id: 'unstitched',
    title: 'UNSTITCHED',
    subtitle: 'Luxury Lawn & Karandi Suits',
    image: '/assets/categories/cat-unstitched.webp',
    to: '/shop?cat=unstitched',
    btnText: 'View All',
  },
  {
    id: 'casual-pret',
    title: 'CASUAL PRET',
    subtitle: 'Daily Sophistication & Solids',
    image: '/assets/categories/cat-casual-pret.webp',
    to: '/shop?cat=pret&work=Solid',
    btnText: 'View All',
  },
  {
    id: 'luxury-pret',
    title: 'LUXURY PRET',
    subtitle: 'Embellished Silk & Chiffon',
    image: '/assets/categories/cat-luxury-pret.webp',
    to: '/shop?cat=pret&work=Embroidered',
    btnText: 'View All',
  },
  {
    id: 'semi-formals',
    title: 'SEMI FORMALS',
    subtitle: 'Festive Evening Wear',
    image: '/assets/categories/cat-semi-formals.webp',
    to: '/shop?cat=formal',
    btnText: 'View All',
  },
  {
    id: 'formals',
    title: 'FORMALS',
    subtitle: 'Handcrafted Peshwas & Sets',
    image: '/assets/categories/cat-formals.webp',
    to: '/shop?cat=formal',
    btnText: 'View All',
  },
  {
    id: 'bridals',
    title: 'BRIDALS',
    subtitle: 'Regal Couture & Lehengas',
    image: '/assets/categories/cat-bridals.webp',
    to: '/shop?cat=formal',
    btnText: 'View All',
  },
]

// Couture Module details
export const coutureModule = {
  title: 'HEAVEN COUTURE',
  subtitle: 'Bespoke Handcrafted Bridal & Formal Masterpieces',
  description: 'Step into the realm of timeless opulence. Each bridal ensemble is custom-created with centuries-old hand zardozi, dabka, and tilla artistry on pure organza and raw silk fabrics.',
  image: '/assets/banners/banner-couture.webp',
  to: '/shop?cat=formal',
  ctaText: 'Shop Now',
  inquireText: 'Book Bridal Appointment',
}

// Spotted / Editorial Lookbook Module
export const spottedItems = [
  {
    id: 'look-1',
    name: 'Eden Embroidered Ensemble',
    category: 'Formals',
    price: 'Rs. 39,500',
    image: '/assets/products/formal-dpink-embroidered.jpg',
    to: '/shop?cat=formal',
  },
  {
    id: 'look-2',
    name: 'Emerald Muse Peshwas',
    category: 'Luxury Pret',
    price: 'Rs. 49,500',
    image: '/assets/products/formal-teal-embroidered.jpg',
    to: '/shop?cat=pret',
  },
  {
    id: 'look-3',
    name: 'Afrozah Chiffon Edit',
    category: 'Festive Formals',
    price: 'Rs. 58,000',
    image: '/assets/products/formal-lilac-embroidered.jpg',
    to: '/shop?cat=formal',
  },
  {
    id: 'look-4',
    name: 'Mareena Velvet Shawl Look',
    category: 'Heritage Shawls',
    price: 'Rs. 28,500',
    image: '/assets/products/shawl-black-embroidered.jpg',
    to: '/shop?cat=shawl',
  },
]

// Keeping bolts export for backwards compatibility
export const bolts = categoryModules.slice(0, 5).map(c => ({
  id: c.id,
  title: c.title,
  line: c.subtitle,
  to: c.to,
  image: c.image,
}))
