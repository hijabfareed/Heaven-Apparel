// ---------------------------------------------------------------------------
// authService.js
// Thin wrappers around the /auth endpoints. Each returns the `data` part of
// our { success, message, data } API response.
// ---------------------------------------------------------------------------
import api from './api.js';

export const signupRequest = async (payload) => (await api.post('/auth/signup', payload)).data.data;
export const loginRequest = async (payload) => (await api.post('/auth/login', payload)).data.data;
export const meRequest = async () => (await api.get('/auth/me')).data.data;
