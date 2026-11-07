// ---------------------------------------------------------------------------
// adminOrderService.js
// API calls used by the admin order pages (all need an admin token, which the
// axios interceptor adds). Each returns the `data` part of the API response.
// ---------------------------------------------------------------------------
import api from './api.js';

// params: { q, status, paymentStatus, gateway, page, limit } -> { orders, payments, pagination }
// payments: totals per gateway and payment status (all orders), for the payments overview
export const fetchAdminOrders = async ({ q, status, paymentStatus, gateway, page = 1, limit = 10 } = {}) => {
  const params = { page, limit };
  if (q) params.q = q;
  if (status) params.status = status;
  if (paymentStatus) params.paymentStatus = paymentStatus;
  if (gateway) params.gateway = gateway;
  return (await api.get('/admin/orders', { params })).data.data;
};

// Refunds a PAID card payment in full through Stripe. Returns the updated order.
export const refundOrder = async (id) => (await api.post(`/admin/orders/${id}/refund`)).data.data.order;

export const fetchAdminOrder = async (id) => (await api.get(`/admin/orders/${id}`)).data.data.order;

// Moves an order to Pending / Processing / Shipped / Delivered; returns the updated order
export const setOrderStatus = async (id, status) =>
  (await api.put(`/admin/orders/${id}/status`, { status })).data.data.order;
