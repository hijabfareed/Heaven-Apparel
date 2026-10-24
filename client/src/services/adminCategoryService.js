// ---------------------------------------------------------------------------
// adminCategoryService.js
// API calls for admin category management (write calls need an admin token,
// added by the axios interceptor). Create / update send FormData because the
// form can include an image file.
// ---------------------------------------------------------------------------
import api from './api.js';

// All categories WITH how many products each one holds (for the admin table)
export const fetchCategoriesWithCounts = async () =>
  (await api.get('/categories', { params: { counts: 'true' } })).data.data.categories;

export const createCategory = async (formData) => (await api.post('/categories', formData)).data.data.category;

export const updateCategory = async (id, formData) => (await api.put(`/categories/${id}`, formData)).data.data.category;

export const deleteCategory = async (id) => (await api.delete(`/categories/${id}`)).data;
