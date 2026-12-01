// ---------------------------------------------------------------------------
// productService.js
// API calls for products and categories. Every function returns the `data`
// part of the standard { success, message, data } response.
// ---------------------------------------------------------------------------
import api from './api.js';

// Removes empty values so the URL only carries real filters
const clean = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));

const catalogRetryDelays = [500, 1500];
const transientStatuses = [408, 500, 502, 503, 504];
const transientCodes = ['ERR_NETWORK', 'ECONNABORTED', 'ETIMEDOUT'];

// Give the storefront API time to recover during a cold start or brief outage.
async function getCatalog(path, config) {
  for (const delay of catalogRetryDelays) {
    try {
      return await api.get(path, config);
    } catch (error) {
      const retryable = error.response
        ? transientStatuses.includes(error.response.status)
        : transientCodes.includes(error.code);
      if (!retryable) throw error;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  return api.get(path, config);
}

// params: { category, collection, size, color, minPrice, maxPrice, sort, page, limit, q,
//           featured, newArrival, bestSeller, onSale }
export const fetchProducts = async (params = {}) =>
  (await getCatalog('/products', { params: clean(params) })).data.data;

export const fetchProduct = async (idOrSlug) => (await api.get(`/products/${idOrSlug}`)).data.data.product;

export const fetchRelated = async (idOrSlug) => (await api.get(`/products/${idOrSlug}/related`)).data.data.products;

export const fetchCategories = async () => (await getCatalog('/categories')).data.data.categories;

export const fetchCategory = async (slug) => (await api.get(`/categories/${slug}`)).data.data.category;

// Up to 6 lightweight matches for the header search dropdown
export const fetchSuggestions = async (q) =>
  (await api.get('/products/suggestions', { params: { q } })).data.data.suggestions;
