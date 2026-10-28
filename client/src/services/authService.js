// ---------------------------------------------------------------------------
// authService.js
// Thin wrappers around the /auth endpoints. Each returns the `data` part of
// our { success, message, data } API response.
// ---------------------------------------------------------------------------
import api from './api.js';

export const signupRequest = async (payload) => (await api.post('/auth/signup', payload)).data.data;
export const loginRequest = async (payload) => (await api.post('/auth/login', payload)).data.data;
export const meRequest = async () => (await api.get('/auth/me')).data.data;

// Google Sign-In: sends the ID token Google gave the browser; the server checks it and returns { user, token }
export const googleLoginRequest = async (credential) => (await api.post('/auth/google', { credential })).data.data;

// Logged-in user changes their own password. Returns { user, token }: the NEW token
// replaces the old one (every other session is signed out by the server).
export const changePasswordRequest = async (payload) => (await api.put('/auth/change-password', payload)).data.data;

// "Forgot password": asks the server to email a reset link. Always answers with the same message.
export const forgotPasswordRequest = async (email) => (await api.post('/auth/forgot-password', { email })).data.message;

// Sets a new password using the token from the emailed link
export const resetPasswordRequest = async (payload) => (await api.post('/auth/reset-password', payload)).data.message;
