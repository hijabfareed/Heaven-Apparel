// ---------------------------------------------------------------------------
// WishlistContext.jsx
// Keeps the ids of the saved products and shares them with the whole app
// (heart icons, the header counter and the /wishlist page).
// Two storage back-ends, like the cart:
//   GUEST      -> ids kept in localStorage (key "ha_wishlist")
//   LOGGED IN  -> ids kept on the server (Wishlist collection)
// When a guest logs in, the guest ids are merged into the server wishlist and
// the local copy is cleared.
// ---------------------------------------------------------------------------
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';
import { useLoginPrompt } from './LoginPromptContext.jsx';
import {
  getServerWishlist, addServerWishlistItem, removeServerWishlistItem, mergeServerWishlist,
} from '../services/wishlistService.js';

const WishlistContext = createContext(null);
const STORAGE_KEY = 'ha_wishlist';

const readGuest = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
};

export function WishlistProvider({ children }) {
  // admins use the admin panel, not the shop: they get the guest wishlist here
  const { shopper: user, loading: authLoading } = useAuth();
  const { show } = useToast();
  const { askLogin } = useLoginPrompt();

  // useState: the saved product ids. A logged-in user's ids are fetched below.
  const [ids, setIds] = useState(readGuest);
  // useRef: which user the ids were last synced for (avoids double merges)
  const syncedFor = useRef(null);

  // Guests: keep the ids in localStorage so a refresh keeps them
  useEffect(() => {
    if (!user) localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  }, [ids, user]);

  // useEffect: react to login / logout
  //  - login: merge the guest ids into the server wishlist (or just load it)
  //  - logout: go back to the guest wishlist
  useEffect(() => {
    if (authLoading) return;
    const userId = user?._id || user?.id || null;
    if (syncedFor.current === userId) return;
    syncedFor.current = userId;

    if (!userId) {
      // Logged out: clear the signed-in user's wishlist so it is not saved as the guest list
      localStorage.removeItem(STORAGE_KEY);
      setIds([]);
      return;
    }
    (async () => {
      try {
        const guest = readGuest();
        const result = guest.length ? await mergeServerWishlist(guest) : await getServerWishlist();
        localStorage.removeItem(STORAGE_KEY);
        setIds(result.productIds);
      } catch {
        // keep what we have; the next save will show any problem
      }
    })();
  }, [user, authLoading]);

  // Save or remove one product. The heart updates at once; the server is then
  // told, and if it refuses, the list is reloaded from the server.
  const toggle = useCallback(
    async (id) => {
      // guests cannot save products: ask them to log in or create an account
      if (!user) {
        askLogin('save items to your wishlist');
        return;
      }
      const wished = ids.includes(id);
      show(wished ? 'Removed from your wishlist' : 'Saved to your wishlist');
      setIds((prev) => (wished ? prev.filter((x) => x !== id) : [...prev, id]));
      if (!user) return;
      try {
        const result = wished ? await removeServerWishlistItem(id) : await addServerWishlistItem(id);
        setIds(result.productIds);
      } catch {
        // the server refused: show what it actually has
        getServerWishlist().then((r) => setIds(r.productIds)).catch(() => {});
      }
    },
    [ids, user, show, askLogin]
  );

  // useMemo: the context value only changes when `ids` changes
  const value = useMemo(
    () => ({ ids, count: ids.length, toggle, has: (id) => ids.includes(id) }),
    [ids, toggle]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

// Convenience hook: `const { count, toggle } = useWishlist()`
export const useWishlist = () => useContext(WishlistContext);
