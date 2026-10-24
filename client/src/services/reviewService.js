// ---------------------------------------------------------------------------
// reviewService.js
// Reviews for one product. Reading is public; writing needs a logged-in customer.
// ---------------------------------------------------------------------------
import api from './api.js';

// -> { reviews: [...], summary: { count, average, distribution: { 5: n, ... } } }
export const fetchReviews = async (productId) => (await api.get(`/products/${productId}/reviews`)).data.data;

// body: { rating, title, comment } -> { review, summary }
export const postReview = async (productId, body) =>
  (await api.post(`/products/${productId}/reviews`, body)).data.data;
