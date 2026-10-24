// ---------------------------------------------------------------------------
// cartService.js
// API calls for the logged-in user's server cart. Every function returns the
// cart object { items, itemCount, subtotal, shipping, total } built by the
// server (totals are calculated server-side).
// ---------------------------------------------------------------------------
import api from './api.js';

export const getServerCart = async () => (await api.get('/cart')).data.data;

export const addServerItem = async ({ productId, size, color, quantity }) =>
  (await api.post('/cart/items', { productId, size, color, quantity })).data.data;

export const updateServerItem = async (lineId, quantity) =>
  (await api.put(`/cart/items/${lineId}`, { quantity })).data.data;

export const removeServerItem = async (lineId) => (await api.delete(`/cart/items/${lineId}`)).data.data;

export const clearServerCart = async () => (await api.delete('/cart')).data.data;

// Sends the guest cart lines so the server can merge them into the user cart
export const mergeServerCart = async (items) => (await api.post('/cart/merge', { items })).data.data;
