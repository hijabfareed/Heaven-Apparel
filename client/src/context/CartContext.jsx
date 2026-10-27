// ---------------------------------------------------------------------------
// CartContext.jsx
// One cart API for the whole UI, two storage back-ends:
//   GUEST        -> lines kept in localStorage (key "ha_guest_cart")
//   LOGGED IN    -> lines kept on the server (Cart collection)
// When a guest logs in, the guest lines are sent to POST /cart/merge and the
// local copy is cleared. Components only use: items, itemCount, subtotal,
// shipping, total, addItem, updateQuantity, removeItem, clearCart, open/close.
// ---------------------------------------------------------------------------
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import {
  getServerCart, addServerItem, updateServerItem, removeServerItem, clearServerCart, mergeServerCart,
} from '../services/cartService.js';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '../data/constants.js';
import { TOKEN_KEY } from '../services/api.js';
import { errorMessage } from '../utils/format.js';

const CartContext = createContext(null);
const GUEST_KEY = 'ha_guest_cart';
const MAX_QTY = 10;

const readGuest = () => {
  try {
    return JSON.parse(localStorage.getItem(GUEST_KEY)) || [];
  } catch {
    return [];
  }
};

// Same line (product + size + colour) is the same cart row
const lineKey = (productId, size = '', color = '') => `${productId}|${size}|${color}`;

// Turn the server response into the shape the UI uses
const fromServer = (cart) => ({
  items: cart.items.map((l) => ({ ...l, key: l._id })),
  totals: { subtotal: cart.subtotal, shipping: cart.shipping, total: cart.total },
});

export function CartProvider({ children }) {
  // admins use the admin panel, not the shop: they get the guest cart here, never a server cart
  const { shopper: user, loading: authLoading } = useAuth();

  // useState: the lines shown in the UI, the server totals and whether the drawer is open
  const [items, setItems] = useState(readGuest);
  const [serverTotals, setServerTotals] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  // useState: false while a logged-in user's server cart is still being fetched,
  // so pages (checkout) do not treat the temporary empty list as an empty cart
  const [ready, setReady] = useState(() => !localStorage.getItem(TOKEN_KEY));
  // useRef: remembers which user id the cart was last synced for (avoids double merges)
  const syncedFor = useRef(null);

  // Save guest lines to localStorage whenever they change (guests only)
  useEffect(() => {
    if (!user) localStorage.setItem(GUEST_KEY, JSON.stringify(items));
  }, [items, user]);

  // useEffect: react to login / logout
  //  - login: merge guest lines into the server cart (or just load it)
  //  - logout: forget the server cart and start with an empty guest cart
  useEffect(() => {
    if (authLoading) return;
    const userId = user?._id || user?.id || null;
    if (syncedFor.current === userId) return;
    syncedFor.current = userId;

    if (!userId) {
      // Logged out: drop the signed-in user's cart from memory and from storage.
      // The guest cart starts empty; without this, the previous user's lines
      // would be saved as the guest cart and shown to the next visitor.
      localStorage.removeItem(GUEST_KEY);
      setServerTotals(null);
      setItems([]);
      setReady(true);
      return;
    }
    (async () => {
      try {
        const guest = readGuest();
        const cart = guest.length
          ? await mergeServerCart(guest.map((l) => ({ productId: l.productId, size: l.size, color: l.color, quantity: l.quantity })))
          : await getServerCart();
        localStorage.removeItem(GUEST_KEY);
        const next = fromServer(cart);
        setItems(next.items);
        setServerTotals(next.totals);
      } catch {
        // keep whatever we had; the next action will surface any problem
      } finally {
        setReady(true);
      }
    })();
  }, [user, authLoading]);

  // Apply a server response to state
  const applyServer = useCallback((cart) => {
    const next = fromServer(cart);
    setItems(next.items);
    setServerTotals(next.totals);
  }, []);

  // ---- actions -------------------------------------------------------------
  // Each returns { ok, message } and never throws, so buttons can show feedback.
  const addItem = useCallback(
    async (product, { size = '', color = '', quantity = 1 } = {}) => {
      setBusy(true);
      try {
        if (user) {
          applyServer(await addServerItem({ productId: product._id, size, color, quantity }));
        } else {
          if (product.stock < 1) return { ok: false, message: `${product.name} is out of stock` };
          setItems((prev) => {
            const key = lineKey(product._id, size, color);
            const existing = prev.find((l) => l.key === key);
            if (existing) {
              // map: bump the quantity of the matching line only (capped by stock and 10)
              return prev.map((l) =>
                l.key === key ? { ...l, quantity: Math.min(l.quantity + quantity, MAX_QTY, product.stock) } : l
              );
            }
            return [
              ...prev,
              {
                key, productId: product._id, name: product.name, slug: product.slug, fabric: product.fabric,
                image: product.images[0], price: product.price, oldPrice: product.oldPrice,
                stock: product.stock, size, color, quantity: Math.min(quantity, product.stock),
              },
            ];
          });
        }
        setIsOpen(true);
        return { ok: true };
      } catch (err) {
        return { ok: false, message: errorMessage(err, 'Could not add to cart') };
      } finally {
        setBusy(false);
      }
    },
    [user, applyServer]
  );

  const updateQuantity = useCallback(
    async (line, quantity) => {
      if (quantity < 1) return { ok: false };
      const qty = Math.min(quantity, MAX_QTY, line.stock || MAX_QTY);
      try {
        if (user) applyServer(await updateServerItem(line.key, qty));
        else setItems((prev) => prev.map((l) => (l.key === line.key ? { ...l, quantity: qty } : l)));
        return { ok: true };
      } catch (err) {
        return { ok: false, message: errorMessage(err) };
      }
    },
    [user, applyServer]
  );

  const removeItem = useCallback(
    async (line) => {
      try {
        if (user) applyServer(await removeServerItem(line.key));
        else setItems((prev) => prev.filter((l) => l.key !== line.key)); // filter: drop that line
        return { ok: true };
      } catch (err) {
        return { ok: false, message: errorMessage(err) };
      }
    },
    [user, applyServer]
  );

  const clearCart = useCallback(async () => {
    try {
      if (user) applyServer(await clearServerCart());
      else setItems([]);
    } catch {
      setItems([]);
    }
  }, [user, applyServer]);

  // After an order is placed the server already emptied the cart
  const resetLocal = useCallback(() => {
    setItems([]);
    setServerTotals(null);
  }, []);

  // ---- derived values ------------------------------------------------------
  // useMemo: recalculated only when the lines or server totals change
  const value = useMemo(() => {
    // reduce: sums price x quantity of all lines
    const subtotal = serverTotals?.subtotal ?? items.reduce((s, l) => s + l.price * l.quantity, 0);
    const itemCount = items.reduce((s, l) => s + l.quantity, 0);
    const shipping = serverTotals?.shipping ?? (subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE);
    return {
      items, itemCount, subtotal, shipping, total: subtotal + shipping, busy, isOpen, ready,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem, updateQuantity, removeItem, clearCart, resetLocal,
    };
  }, [items, serverTotals, busy, isOpen, ready, addItem, updateQuantity, removeItem, clearCart, resetLocal]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
