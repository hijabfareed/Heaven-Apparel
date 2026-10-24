// ---------------------------------------------------------------------------
// wishlistService.js
// API calls for the logged-in customer's wishlist. Every function returns
// { productIds }: the ids of the saved products, as the server holds them.
// ---------------------------------------------------------------------------
import api from './api.js';

export const getServerWishlist = async () => (await api.get('/wishlist')).data.data;

export const addServerWishlistItem = async (productId) =>
  (await api.post('/wishlist/items', { productId })).data.data;

export const removeServerWishlistItem = async (productId) =>
  (await api.delete(`/wishlist/items/${productId}`)).data.data;

// Sends the guest wishlist ids so the server can merge them in at login
export const mergeServerWishlist = async (productIds) =>
  (await api.post('/wishlist/merge', { productIds })).data.data;
