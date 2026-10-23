// context/WishlistContext.jsx
// PURPOSE: remembers which products the shopper has "hearted".
//
// DATA FLOW: main.jsx wraps the app in <WishlistProvider>. ProductCard and the
// Product page call toggle(slug); the Header shows "count"; the Wishlist page
// reads "items". Only slugs are saved in localStorage, full products come
// from data/products.js.
import { createContext, useCallback, useContext, useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'
import { getProductBySlug } from '../data/products'

const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  // Saved as an array of slugs, e.g. ['masaya', 'poppy']
  const [slugs, setSlugs] = useLocalStorage('ha-wishlist', [])

  // Add the slug if it is missing, remove it if it is already there.
  const toggle = useCallback(
    (slug) => {
      setSlugs((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]))
    },
    [setSlugs],
  )

  const value = useMemo(
    () => ({
      slugs,
      count: slugs.length,
      // map() turns slugs into product objects; filter(Boolean) removes any
      // undefined entries (products that no longer exist).
      items: slugs.map(getProductBySlug).filter(Boolean),
      has: (slug) => slugs.includes(slug),
      toggle,
      clear: () => setSlugs([]),
    }),
    [slugs, toggle, setSlugs],
  )

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (!context) throw new Error('useWishlist must be used inside <WishlistProvider>')
  return context
}
