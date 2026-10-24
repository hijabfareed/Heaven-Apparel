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
  { label: 'Winter Wear', to: '/category/winter-wear' },
  { label: 'Winter Essentials', to: '/category/winter-essentials', child: true }, // sub-category of Winter Wear
  { label: 'Sale', to: '/category/sale', highlight: true },
];

// Menu thumbnails: the menu shows a small photo beside each category. These photos live in
// assets/menu and are used ONLY there (the home-page tiles use the photos in assets/categories).
// A category that is not listed (Sale, Winter Essentials, or one the admin adds later) falls
// back to its own category image.
export const menuImages = {
  'new-arrivals': '/assets/menu/new-arrivals.jpg',
  unstitched: '/assets/menu/unstitched.jpg',
  'casual-pret': '/assets/menu/casual-pret.jpg',
  'luxury-pret': '/assets/menu/luxury-pret.jpg',
  formals: '/assets/menu/formals.jpg',
  'winter-wear': '/assets/menu/winter-wear.jpg',
};

// Quick links in the menu that are NOT categories: one kind of product inside a category.
// `under` is the slug of the category they sit beneath. They open that category's page with
// the product `type` filter (?type=poncho), which the products API understands.
export const menuExtras = [
  { under: 'winter-wear', label: 'Shawls', to: '/category/winter-wear?type=shawl', image: '/assets/menu/shawls.jpg' },
  { under: 'winter-essentials', label: 'Ponchos', to: '/category/winter-essentials?type=poncho', image: '/assets/menu/ponchos.jpg' },
  { under: 'winter-essentials', label: 'Coats', to: '/category/winter-essentials?type=coat', image: '/assets/menu/coats.jpg' },
  { under: 'winter-essentials', label: 'Caps', to: '/category/winter-essentials?type=cap', image: '/assets/menu/caps.jpg' },
];

// Names for the product `type` values (used by the "Showing: ..." chip on category pages)
export const productTypeLabels = { shawl: 'Shawls', poncho: 'Ponchos', coat: 'Coats', cap: 'Caps' };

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
