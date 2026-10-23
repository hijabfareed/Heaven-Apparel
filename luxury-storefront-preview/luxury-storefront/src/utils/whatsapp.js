// utils/whatsapp.js
// PURPOSE: build the "Inquire on WhatsApp" link for a product.
// DATA FLOW: site.js holds the phone number -> this helper combines it with the
// product page URL -> ProductCard and Product page put the result in an <a href>.
import { site } from '../data/site'

// Example result:
// https://api.whatsapp.com/send?phone=923201010550&text=Hey%2C%20I%20am%20interested%20in%20this%20https%3A%2F%2F...
export function whatsappProductLink(product) {
  // window.location.origin is the current site address (http://localhost:5173 in dev).
  const productUrl = `${window.location.origin}/products/${product.slug}`
  const text = `Hey, I am interested in this ${productUrl}`
  // encodeURIComponent turns spaces, commas and slashes into URL-safe codes.
  return `https://api.whatsapp.com/send?phone=${site.whatsappNumber}&text=${encodeURIComponent(text)}`
}

// A general "chat with us" link with no product attached (used in the footer/contact page).
export function whatsappChatLink(message = 'Hi, I have a question about my order.') {
  return `https://api.whatsapp.com/send?phone=${site.whatsappNumber}&text=${encodeURIComponent(message)}`
}
