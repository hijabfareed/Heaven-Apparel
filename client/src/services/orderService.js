// ---------------------------------------------------------------------------
// orderService.js
// API calls for orders (all need a logged-in user; the axios interceptor adds
// the token). Return the `data` part of the standard API response.
// ---------------------------------------------------------------------------
import api from './api.js';

// payload: { shippingAddress: {...}, paymentMethod: 'COD' | 'STRIPE', notes }
// Returns { order, paymentUrl }. paymentUrl is set for card payments: send the customer there.
export const placeOrder = async (payload) => (await api.post('/orders', payload)).data.data;

export const fetchMyOrders = async () => (await api.get('/orders/mine')).data.data.orders;

export const fetchOrder = async (id) => (await api.get(`/orders/${id}`)).data.data.order;
