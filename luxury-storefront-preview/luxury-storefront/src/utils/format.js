// utils/format.js
// PURPOSE: formatting helpers shared by every component that shows money.
// DATA FLOW: products store plain numbers (e.g. 245000). Components call
// formatPrice(product.price) right before rendering, so the data stays clean.

// Intl.NumberFormat is built into JavaScript. 'en-PK' groups digits the
// Pakistani way with commas (245,000). We add the "Rs." prefix ourselves.
const numberFormatter = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 })

export function formatPrice(amount) {
  // null / undefined means "price on request" (shown as an Inquire button instead).
  if (amount === null || amount === undefined) return 'Price on request'
  return `Rs. ${numberFormatter.format(amount)}`
}

// Percentage saved, rounded. Example: was 19,950 now 15,960 -> 20.
export function discountPercent(price, compareAtPrice) {
  if (!price || !compareAtPrice || compareAtPrice <= price) return 0
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
}

// Split a sale price into 3 equal installments (rounded up to the next rupee).
export function installmentAmount(price, parts = 3) {
  return Math.ceil(price / parts)
}
