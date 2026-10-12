// ---------------------------------------------------------------------------
// WishlistContext.jsx
// Keeps the list of wishlisted product ids and shares it with the whole app
// (heart icons on cards + the counter in the header). Saved in localStorage
// so it survives a refresh. (A full wishlist page + server sync is Day 21.)
// ---------------------------------------------------------------------------
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const WishlistContext = createContext(null);
const STORAGE_KEY = 'ha_wishlist';

export function WishlistProvider({ children }) {
  // useState: array of product ids. Lazy initialiser reads localStorage once.
  const [ids, setIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  // useEffect: write to localStorage every time the list changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  }, [ids]);

  // useCallback: keeps the function identity stable between renders so
  // child components that receive it do not re-render needlessly
  const toggle = useCallback((id) => {
    setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  // useMemo: the context value only changes when `ids` changes
  const value = useMemo(
    () => ({ ids, count: ids.length, toggle, has: (id) => ids.includes(id) }),
    [ids, toggle]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

// Convenience hook: `const { count, toggle } = useWishlist()`
export const useWishlist = () => useContext(WishlistContext);
