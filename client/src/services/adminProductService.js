// ---------------------------------------------------------------------------
// adminProductService.js
// API calls used by the admin product pages. Reads reuse the public product
// endpoints; writes need an admin token (the axios interceptor adds it).
// Create and update send FormData (multipart) because the form can include
// image files; axios sets the correct Content-Type + boundary by itself.
// ---------------------------------------------------------------------------
import api from './api.js';

// Table data: filters + pagination. `exactCategory` makes "Sale" / "New Arrivals"
// show only products assigned to them (not every discounted / flagged product).
export const fetchAdminProducts = async ({ q, category, page = 1, limit = 10 }) => {
  const params = { page, limit, sort: 'newest' };
  if (q) {
    params.q = q;
    delete params.sort; // searches are ranked by relevance
  }
  if (category) {
    params.category = category;
    params.exactCategory = 'true';
  }
  return (await api.get('/products', { params })).data.data; // { products, pagination }
};

export const createProduct = async (formData) => (await api.post('/products', formData)).data.data.product;

export const updateProduct = async (id, formData) => (await api.put(`/products/${id}`, formData)).data.data.product;

export const deleteProduct = async (id) => (await api.delete(`/products/${id}`)).data;
