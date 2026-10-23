// context/CartContext.jsx
// PURPOSE: holds the shopping cart for the WHOLE app, so the header badge, the
// cart drawer, product pages and the Cart page all read and change the same data.
//
// DATA FLOW:
//   1) main.jsx wraps <App /> in <CartProvider>.
//   2) Any component calls useCart() to get { items, addItem, ... }.
//   3) We store only { slug, size, qty } per line in localStorage (via
//      useLocalStorage), then join each line with the full product from
//      data/products.js, so prices and photos always come from one place.
//
// What is Context? Normally data is passed parent -> child through props.
// Context lets any component deep in the tree read shared data directly,
// without "prop drilling" through every level in between.
import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'
import { getProductBySlug } from '../data/products'
import { site } from '../data/site'

// createContext() makes the "channel" that components subscribe to.
const CartContext = createContext(null)

export function CartProvider({ children }) {
  // Saved cart lines, e.g. [{ slug: 'poppy', size: 'S', qty: 2 }]
  const [lines, setLines] = useLocalStorage('ha-cart', [])
  // Whether the slide-in cart drawer is open. Not saved: it should start closed.
  const [isCartOpen, setCartOpen] = useState(false)

  // useCallback(fn, [deps]) returns the SAME function object between renders
  // unless a dependency changes. That stops components that receive these
  // functions from re-rendering for no reason.
  const addItem = useCallback(
    (slug, size, qty = 1) => {
      // Functional update: we receive the latest "prev" lines, so two quick clicks
      // never overwrite each other.
      setLines((prev) => {
        // some() returns true if at least one line matches this product + size.
        const exists = prev.some((l) => l.slug === slug && l.size === size)
        if (exists) {
          // map() returns a NEW array (React needs a new reference to notice a
          // change); the matching line gets a bigger qty, the rest are copied as-is.
          return prev.map((l) => (l.slug === slug && l.size === size ? { ...l, qty: l.qty + qty } : l))
        }
        // Otherwise add a new line to the end.
        return [...prev, { slug, size, qty }]
      })
    },
    [setLines],
  )

  const updateQty = useCallback(
    (slug, size, qty) => {
      setLines((prev) =>
        prev
          .map((l) => (l.slug === slug && l.size === size ? { ...l, qty } : l))
          // filter() drops any line whose quantity reached 0.
          .filter((l) => l.qty > 0),
      )
    },
    [setLines],
  )

  const removeItem = useCallback(
    (slug, size) => setLines((prev) => prev.filter((l) => !(l.slug === slug && l.size === size))),
    [setLines],
  )

  const clearCart = useCallback(() => setLines([]), [setLines])

  // useMemo(fn, [deps]) remembers the RESULT of a calculation and only redoes it
  // when a dependency changes. Joining lines with products and adding up totals
  // runs on every render otherwise, so we memoise it.
  const value = useMemo(() => {
    // 1) Attach the full product to each line. If a product was removed from the
    //    catalogue, getProductBySlug returns undefined and filter() drops the line.
    const items = lines
      .map((line) => ({ ...line, product: getProductBySlug(line.slug) }))
      .filter((line) => line.product)

    // 2) reduce() walks the array carrying a running total ("sum") and returns
    //    one final value. Start value is 0.
    const count = items.reduce((sum, line) => sum + line.qty, 0)
    const subtotal = items.reduce((sum, line) => sum + (line.product.price || 0) * line.qty, 0)

    const shipping = subtotal === 0 || subtotal >= site.freeShippingThreshold ? 0 : site.shippingFee
    const total = subtotal + shipping
    const amountToFreeShipping = Math.max(site.freeShippingThreshold - subtotal, 0)

    return {
      items,
      count,
      subtotal,
      shipping,
      total,
      amountToFreeShipping,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      isCartOpen,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
    }
  }, [lines, isCartOpen, addItem, updateQty, removeItem, clearCart])

  // Every component inside <CartProvider> can now read "value".
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// Custom hook so components write useCart() instead of useContext(CartContext).
// useContext(SomeContext) reads the nearest Provider's value above this component.
export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside <CartProvider>')
  return context
}
