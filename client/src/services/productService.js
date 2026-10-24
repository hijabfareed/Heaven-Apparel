// ---------------------------------------------------------------------------
// productService.js
// API calls for products and categories. Every function returns the `data`
// part of the standard { success, message, data } response.
// ---------------------------------------------------------------------------
import api from './api.js';

// Removes empty values so the URL only carries real filters
const clean = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));

// params: { category, collection, size, color, minPrice, maxPrice, sort, page, limit, q,
//           featured, newArrival, bestSeller, onSale }
export const fetchProducts = async (params = {}) =>
  (await api.get('/products', { params: clean(params) })).data.data;

export const fetchProduct = async (idOrSlug) => (await api.get(`/products/${idOrSlug}`)).data.data.product;

export const fetchRelated = async (idOrSlug) => (await api.get(`/products/${idOrSlug}/related`)).data.data.products;

export const fetchCategories = async () => (await api.get('/categories')).data.data.categories;

export const fetchCategory = async (slug) => (await api.get(`/categories/${slug}`)).data.data.category;

// Up to 6 lightweight matches for the header search dropdown
export const fetchSuggestions = async (q) =>
  (await api.get('/products/suggestions', { params: { q } })).data.data.suggestions;
