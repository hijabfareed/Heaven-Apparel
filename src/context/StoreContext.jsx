// ============================================================
// StoreContext: cart + wishlist state shared by the WHOLE app.
// ============================================================
// PROBLEM: the header shows the cart count, the product page adds to the cart,
// and the checkout page reads the cart. These live in different parts of the
// component tree, so passing props down through every level would be painful.
//
// SOLUTION: React Context. We keep the state in one Provider at the top of the
// app, and any component below it can read it with the useStore() hook.
//
// DATA FLOW:
//   ProductCard (click "Add to bag") -> addToCart() -> state changes here
//   -> every component using useStore() re-renders (Header count, Drawer list)
//   -> useEffect saves the new state to localStorage so a refresh keeps it.

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getProduct } from '../data/products'
import { shipping } from '../data/site'

const StoreContext = createContext(null)

// Read a saved value from localStorage. try/catch because it can throw
// (private browsing, blocked storage) and the store must still work.
function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function StoreProvider({ children }) {
  // Cart is a list of { id, qty, size? }. We store only ids and quantities,
  // never prices: prices are looked up from the product data each time,
  // so a price change in products.js can never leave stale numbers in a cart.
  const [cart, setCart] = useState(() => load('ha-cart', []))
  const [wishlist, setWishlist] = useState(() => load('ha-wishlist', []))
  const [drawerOpen, setDrawerOpen] = useState(false)

  // useEffect with a dependency array runs ONLY when that value changes.
  // Here: "whenever cart changes, save it".
  useEffect(() => {
    try {
      localStorage.setItem('ha-cart', JSON.stringify(cart))
    } catch {
      /* storage unavailable: the cart simply won't survive a refresh */
    }
  }, [cart])

  useEffect(() => {
    try {
      localStorage.setItem('ha-wishlist', JSON.stringify(wishlist))
    } catch {
      /* ignore */
    }
  }, [wishlist])

  // ---- Cart actions -------------------------------------------------
  // A stitched item in two sizes is two separate lines, so each line is
  // identified by `key` (id plus size), not by the product id alone.
  const lineKey = (item) => (item.size ? `${item.id}|${item.size}` : item.id)

  const addToCart = (id, qty = 1, size = '') => {
    const key = lineKey({ id, size })
    setCart((prev) => {
      const existing = prev.find((item) => lineKey(item) === key)
      // .map builds a NEW array (React needs new arrays, never mutate the old one)
      if (existing) return prev.map((item) => (lineKey(item) === key ? { ...item, qty: item.qty + qty } : item))
      return [...prev, size ? { id, qty, size } : { id, qty }]
    })
    setDrawerOpen(true) // show the user what happened
  }

  const setQty = (key, qty) => {
    // .filter drops items whose quantity falls to 0 or below
    setCart((prev) => prev.map((i) => (lineKey(i) === key ? { ...i, qty } : i)).filter((i) => i.qty > 0))
  }

  const removeFromCart = (key) => setCart((prev) => prev.filter((i) => lineKey(i) !== key))
  const clearCart = () => setCart([])

  // ---- Wishlist actions ---------------------------------------------
  const toggleWishlist = (id) =>
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  // ---- Derived values -----------------------------------------------
  // useMemo caches a calculation and redoes it only when `cart` changes.
  // We join each cart row with its product so components get names and prices.
  const lines = useMemo(
    () =>
      cart
        .map((item) => ({ ...item, key: lineKey(item), product: getProduct(item.id) }))
        .filter((line) => line.product), // ignore ids that no longer exist
    [cart]
  )

  const count = lines.reduce((sum, l) => sum + l.qty, 0)
  // .reduce folds a list into one value: here, the running subtotal
  const subtotal = lines.reduce((sum, l) => sum + l.product.salePrice * l.qty, 0)
  const deliveryFee = subtotal === 0 || subtotal >= shipping.freeOver ? 0 : shipping.fee
  const total = subtotal + deliveryFee

  const value = {
    lines,
    count,
    subtotal,
    deliveryFee,
    total,
    addToCart,
    setQty,
    removeFromCart,
    clearCart,
    wishlist,
    toggleWishlist,
    drawerOpen,
    openDrawer: () => setDrawerOpen(true),
    closeDrawer: () => setDrawerOpen(false),
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// Custom hook: components call useStore() instead of useContext(StoreContext).
export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}
