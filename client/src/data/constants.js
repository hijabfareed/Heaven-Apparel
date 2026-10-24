// ---------------------------------------------------------------------------
// constants.js
// Store-wide constants: sizes, colour swatches, sort options and business
// rules. The rule values here must mirror server/utils/constants.js.
// ---------------------------------------------------------------------------

export const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

// Every size option the admin product form offers (shawls and ponchos use the last three)
export const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'S/M', 'L/XL', 'Free Size'];

// Colour name -> hex, used to draw filter and product swatches
export const COLOR_HEX = {
  Ivory: '#F3EBDD', Black: '#1B1B1F', Emerald: '#0F4C3A', Maroon: '#6E1F2F', Navy: '#1E2B5C',
  Mustard: '#C9962B', Rust: '#B4532A', Teal: '#1F7A7A', Pink: '#E58BA3', 'Deep Pink': '#B5476B',
  Lilac: '#B9A3DC', Beige: '#D9C7A5', Grey: '#8A8F98', Brown: '#7A5236', Green: '#2F7D57',
  'Mint Green': '#9CCB8C', Blue: '#3C6FB6', Red: '#B0302A', Gold: '#B8975A', Yellow: '#E8C547',
  White: '#F8F6F1', Purple: '#6B3FA0',
};

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
];

// Orders at or above this amount ship free; below it a flat fee applies
export const FREE_SHIPPING_THRESHOLD = 15000;
export const SHIPPING_FEE = 250;

// Products priced above this are "inquiry only" (WhatsApp instead of cart)
export const INQUIRY_THRESHOLD = 90000;

// Categories where size chips appear on the product card
export const SIZE_CHIP_CATEGORIES = ['casual-pret', 'winter-wear', 'winter-essentials'];

// Business WhatsApp number (country code, no + or spaces). Set VITE_WHATSAPP_NUMBER in client/.env to change it.
export const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '923026323200';

// Pakistani mobile numbers: 03XXXXXXXXX or +923XXXXXXXXX (spaces and dashes allowed)
export const PK_PHONE_REGEX = /^(\+92|0092|92|0)3\d{9}$/;
