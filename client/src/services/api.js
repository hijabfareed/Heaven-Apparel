// ---------------------------------------------------------------------------
// api.js
// The ONE configured axios instance used by every service file.
//  - Request interceptor: attaches the JWT from localStorage to every call.
//  - Response interceptor: if the server says 401 (token expired/invalid) we
//    clear the saved login and tell the app via a window event.
// ---------------------------------------------------------------------------
import axios from 'axios';

export const TOKEN_KEY = 'ha_token';
export const USER_KEY = 'ha_user';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

// Runs before every request leaves the browser
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Runs on every response; `error.response` exists when the server answered
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith('/auth/login') || error.config?.url?.startsWith('/auth/signup');
    if (error.response?.status === 401 && !isAuthCall && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new Event('auth:expired')); // AuthContext listens for this
    }
    return Promise.reject(error);
  }
);

export default api;
