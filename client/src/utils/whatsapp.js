// ---------------------------------------------------------------------------
// whatsapp.js
// Builds the wa.me link used by "Inquire on WhatsApp" buttons. The prefilled
// message contains the product name and its page URL so the team knows which
// piece the customer means. The number is set in Admin > Site content.
// ---------------------------------------------------------------------------
import { INQUIRY_THRESHOLD } from '../data/constants.js';

// `number` is the business WhatsApp number from the site settings (Admin > Site content)
export const whatsappLink = (product, number) => {
  const url = `${window.location.origin}/product/${product.slug}`;
  const text = `Hello Heaven Apparel, I would like to inquire about ${product.name} (${product.fabric}). ${url}`;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
};

// Formals and luxury items above the threshold are sold by inquiry only
export const isInquiryOnly = (product) => product.price > INQUIRY_THRESHOLD;
