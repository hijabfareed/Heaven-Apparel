// ---------------------------------------------------------------------------
// adminOrderService.js
// API calls used by the admin order pages (all need an admin token, which the
// axios interceptor adds). Each returns the `data` part of the API response.
// ---------------------------------------------------------------------------
import api from './api.js';

// params: { q, status, page, limit } -> { orders, pagination }
export const fetchAdminOrders = async ({ q, status, page = 1, limit = 10 } = {}) => {
  const params = { page, limit };
  if (q) params.q = q;
  if (status) params.status = status;
  return (await api.get('/admin/orders', { params })).data.data;
};

export const fetchAdminOrder = async (id) => (await api.get(`/admin/orders/${id}`)).data.data.order;

// Moves an order to Pending / Processing / Shipped / Delivered; returns the updated order
export const setOrderStatus = async (id, status) =>
  (await api.put(`/admin/orders/${id}/status`, { status })).data.data.order;
