// ---------------------------------------------------------------------------
// site.js
// Central place for brand details, navigation and footer content. Components
// import from here, so editing a link or a phone number happens in ONE file.
// ---------------------------------------------------------------------------

export const brand = {
  name: 'Heaven Apparel',
  tagline: 'Pakistani dresses and modest winter wear',
};

// Copy for the welcome pop-up (shown once per visit, see PromoPopup.jsx)
export const announcement = {
  eyebrow: 'Special offer',
  title: 'Free Delivery',
  text: 'On all orders above Rs. 15,000, anywhere in Pakistan.',
  linkLabel: 'Shop Now',
  linkTo: '/category/new-arrivals',
};

// The 7 category links. `slug` must match the category slugs seeded in the DB
// (server/seed/data.js) because pages call /api/categories/:slug.
export const navLinks = [
  { label: 'New Arrivals', to: '/category/new-arrivals' },
  { label: 'Unstitched', to: '/category/unstitched' },
  { label: 'Casual Pret', to: '/category/casual-pret' },
  { label: 'Luxury Pret', to: '/category/luxury-pret' },
  { label: 'Formals', to: '/category/formals' },
  { label: 'Winter Wear', to: '/category/winter-wear' },
  { label: 'Sale', to: '/category/sale', highlight: true },
];

export const contact = {
  phone: '+92 300 0000000',
  email: 'hello@heavenapparel.pk',
  address: 'Gulberg III, Lahore, Pakistan',
  hours: 'Mon to Sat, 10am to 7pm',
};

export const socialLinks = [
  { label: 'Instagram', href: 'https://instagram.com' },
  { label: 'Facebook', href: 'https://facebook.com' },
  { label: 'TikTok', href: 'https://tiktok.com' },
  { label: 'YouTube', href: 'https://youtube.com' },
];

export const customerCare = [
  { label: 'Shipping and Delivery', to: '/info/shipping' },
  { label: 'Returns and Exchange', to: '/info/returns' },
  { label: 'Size Guide', to: '/info/size-guide' },
  { label: 'Track My Order', to: '/orders' },
  { label: 'Contact Us', to: '/info/contact' },
];

// Cities offered in the checkout dropdown
export const cities = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar',
  'Quetta', 'Sialkot', 'Gujranwala', 'Hyderabad', 'Bahawalpur', 'Sargodha', 'Abbottabad', 'Other',
];

// Instagram-style section: handle + square tiles (placeholder product photos)
export const instagramHandle = '@heavenapparel.pk';
export const instagramTiles = [
  '/assets/products/pret-maroon-embroidered.jpg',
  '/assets/products/shawl-rust-wool.jpg',
  '/assets/products/formal-teal-embroidered.jpg',
  '/assets/products/unstitched-mustard-embroidered.jpg',
  '/assets/products/pret-pink-solid.jpg',
  '/assets/products/formal-lilac-embroidered.jpg',
];
