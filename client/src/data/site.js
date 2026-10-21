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

// The category links (fallback until the API answers; the real menu is built from
// the categories API). `slug` must match the category slugs seeded in the DB
// (server/seed/data.js) because pages call /api/categories/:slug.
export const navLinks = [
  { label: 'New Arrivals', to: '/category/new-arrivals' },
  { label: 'Unstitched', to: '/category/unstitched' },
  { label: 'Casual Pret', to: '/category/casual-pret' },
  { label: 'Luxury Pret', to: '/category/luxury-pret' },
  { label: 'Formals', to: '/category/formals' },
  { label: 'Winter Dresses', to: '/category/winter-dresses' },
  { label: 'Shawls', to: '/category/shawls' },
  { label: 'Ponchos', to: '/category/ponchos' },
  { label: 'Coats', to: '/category/coats' },
  { label: 'Caps', to: '/category/caps' },
  { label: 'Sale', to: '/category/sale', highlight: true },
];

export const contact = {
  phone: '+92 300 0000000',
  email: 'hello@heavenapparel.pk',
  address: 'Gulberg III, Lahore, Pakistan',
  hours: 'Mon to Sat, 10am to 7pm',
};

export const socialLinks = [
  { label: 'Instagram', href: 'https://www.instagram.com/hf.stack/' },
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

// Instagram section: handle + six photos. They are shown as three staggered columns of
// two, so the order below is column by column. These photos are used ONLY here (not on
// any product card or hero slide) so the feed never repeats what is shown elsewhere.
// `position` is the CSS object-position that keeps the subject inside each tile's crop.
export const instagramHandle = '@hf.stack';
export const instagramTiles = [
  { src: '/assets/instagram/green-anarkali.jpg', alt: 'Green embroidered anarkali with a dupatta', position: '50% 40%' },
  { src: '/assets/instagram/black-gold-floral.jpg', alt: 'Black and gold floral kameez with palazzo', position: '50% 12%' },
  { src: '/assets/instagram/navy-maroon-gowns.jpg', alt: 'Navy and maroon embroidered gowns', position: '50% 45%' },
  { src: '/assets/instagram/red-lehenga.jpg', alt: 'Red embroidered lehenga with a veil', position: '50% 60%' },
  { src: '/assets/instagram/pale-blue-dress.jpg', alt: 'Pale blue long dress against a rustic wooden wall', position: '50% 0%' },
  { src: '/assets/instagram/golden-cape.jpg', alt: 'Golden dress with embroidered cape sleeves', position: '50% 15%' },
];
