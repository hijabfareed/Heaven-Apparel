// ---------------------------------------------------------------------------
// AuthContext.jsx
// Holds who is logged in and exposes login / signup / logout to every
// component. The JWT + user are mirrored in localStorage so a page refresh
// keeps you logged in; on startup we re-check the token with GET /auth/me.
//
// `user` is whoever is logged in (customer OR admin; the admin panel uses it).
// `shopper` is the same person ONLY when they are a customer: the public shop
// uses it, so an admin who is signed in to the admin panel is shown as a normal
// visitor on the storefront (no admin name, no admin link, no server cart).
// ---------------------------------------------------------------------------
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { TOKEN_KEY, USER_KEY } from '../services/api.js';
import { loginRequest, signupRequest, meRequest, changePasswordRequest, googleLoginRequest } from '../services/authService.js';

const AuthContext = createContext(null);

// Read the saved user safely (localStorage may be empty or corrupted)
const readSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  // useState: the logged-in user object (or null for guests)
  const [user, setUser] = useState(readSavedUser);
  // useState: true while we verify a saved token on first load
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  // Save a successful login/signup response everywhere it is needed
  const persist = useCallback(({ user: u, token }) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const login = useCallback(async (credentials) => persist(await loginRequest(credentials)), [persist]);
  const signup = useCallback(async (details) => persist(await signupRequest(details)), [persist]);
  const loginWithGoogle = useCallback(async (credential) => persist(await googleLoginRequest(credential)), [persist]);
  // Changing the password signs out other sessions, so the server hands back a fresh token to keep this one
  const changePassword = useCallback(
    async (currentPassword, newPassword) => persist(await changePasswordRequest({ currentPassword, newPassword })),
    [persist]
  );

  // useEffect: on first load, confirm the saved token is still valid
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    meRequest()
      .then(({ user: fresh }) => {
        localStorage.setItem(USER_KEY, JSON.stringify(fresh));
        setUser(fresh);
      })
      .catch(() => {}) // a 401 is handled by the axios interceptor below
      .finally(() => setLoading(false));
  }, []);

  // useEffect: keep every open tab of the site in step. The saved login is shared by all tabs, so when
  // another tab logs in (for example as a customer) or logs out, this tab follows at once. Without this an
  // admin tab would keep showing the admin panel while its requests already carry the other person's token
  // (and fail with "Admin access only").
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === null || e.key === TOKEN_KEY || e.key === USER_KEY) setUser(readSavedUser());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // useEffect: the axios interceptor fires this event when the token expires
  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, []);

  // useMemo: only rebuild the context value when something it contains changed
  const value = useMemo(
    () => ({
      user,
      shopper: user && user.role !== 'admin' ? user : null,
      loading,
      isAdmin: user?.role === 'admin',
      isSuperAdmin: user?.role === 'admin' && Boolean(user?.isSuperAdmin),
      login,
      signup,
      loginWithGoogle,
      changePassword,
      logout,
    }),
    [user, loading, login, signup, loginWithGoogle, changePassword, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
