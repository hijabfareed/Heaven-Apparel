// ---------------------------------------------------------------------------
// format.js
// Small pure helpers shared by many components.
// ---------------------------------------------------------------------------

// 12500 -> "Rs. 12,500"
export const formatPrice = (n) => `Rs. ${Math.round(Number(n) || 0).toLocaleString('en-PK')}`;

// ISO date -> "12 Oct 2026"
export const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// Percentage off, e.g. price 8000 / oldPrice 10000 -> 20
export const discountPercent = (price, oldPrice) =>
  oldPrice && oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

// Pulls the readable message out of an axios error (our API format: { message }).
export const errorMessage = (err, fallback = 'Something went wrong. Please try again.') =>
  err?.response?.data?.message || (err?.code === 'ERR_NETWORK' ? 'Cannot reach the server.' : fallback);
