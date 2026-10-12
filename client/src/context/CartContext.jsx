// ---------------------------------------------------------------------------
// CartContext.jsx (Day 3 stub)
// Only exposes the counters the header needs. The real cart (guest cart in
// localStorage, server cart, merge on login) replaces this on Day 12.
// ---------------------------------------------------------------------------
import { createContext, useContext, useMemo } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // useMemo: builds the value object once instead of on every render
  const value = useMemo(() => ({ itemCount: 0, subtotal: 0, openCart: () => {} }), []);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
