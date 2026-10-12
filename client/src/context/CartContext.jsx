// ---------------------------------------------------------------------------
// CartContext.jsx (interim version)
// Exposes the cart API the UI needs. The working implementation (guest cart in
// localStorage, server cart, merge on login) replaces this on Day 12.
// ---------------------------------------------------------------------------
import { createContext, useContext, useMemo } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // useMemo: builds the value object once instead of on every render
  const value = useMemo(
    () => ({ items: [], itemCount: 0, subtotal: 0, addItem: async () => {}, openCart: () => {} }),
    []
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
