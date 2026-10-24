// ---------------------------------------------------------------------------
// CartSidebar.jsx
// Slide-in cart panel (opens when you add an item or click the bag icon).
// Closes on Escape, backdrop click or when the route changes.
// ---------------------------------------------------------------------------
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { FREE_SHIPPING_THRESHOLD } from '../../data/constants.js';
import { formatPrice } from '../../utils/format.js';
import { CloseIcon } from '../ui/Icons.jsx';
import Button from '../ui/Button.jsx';
import CartLine from './CartLine.jsx';

export default function CartSidebar() {
  const { isOpen, closeCart, items, itemCount, subtotal, updateQuantity, removeItem } = useCart();
  const { pathname } = useLocation();

  // useEffect: close the drawer after navigating to another page
  useEffect(() => {
    closeCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // useEffect: Escape closes; page scroll is locked while open
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeCart();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="fixed inset-0 z-[70]">
      <button aria-label="Close cart" onClick={closeCart} className="absolute inset-0 animate-fade-in bg-black/50" />
      <aside
        className="absolute right-0 top-0 flex h-full w-full max-w-md animate-slide-left flex-col bg-ivory shadow-drawer"
        role="dialog"
        aria-label="Shopping cart"
      >
        <div className="flex items-center justify-between border-b border-ivory-200 px-5 py-4">
          <h2 className="text-lg uppercase tracking-luxe">Your Cart ({itemCount})</h2>
          <button onClick={closeCart} aria-label="Close cart"><CloseIcon /></button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="font-serif text-xl">Your cart is empty</p>
            <p className="text-sm text-ink-soft">Discover pieces made to be loved.</p>
            <Button to="/category/new-arrivals" onClick={closeCart}>Shop new arrivals</Button>
          </div>
        ) : (
          <>
            <div className="border-b border-ivory-200 px-5 py-3 text-xs text-ink-soft">
              {remaining > 0 ? (
                <>Add <strong className="text-ink">{formatPrice(remaining)}</strong> more for free delivery</>
              ) : (
                <span className="text-maroon">You have free delivery</span>
              )}
              <div className="mt-2 h-1 bg-ivory-200"><div className="h-1 bg-gold transition-all" style={{ width: `${progress}%` }} /></div>
            </div>

            <ul className="flex-1 overflow-y-auto px-5">
              {/* items.map: one row per cart line */}
              {items.map((line) => (
                <CartLine key={line.key} line={line} onQuantity={updateQuantity} onRemove={removeItem} onNavigate={closeCart} />
              ))}
            </ul>

            <div className="border-t border-ivory-200 p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="uppercase tracking-widest">Subtotal</span>
                <span className="text-lg font-medium">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-ink-muted">Delivery is calculated at checkout.</p>
              <div className="mt-4 space-y-2">
                <Button to="/checkout" fullWidth size="lg">Checkout</Button>
                <Link to="/cart" className="block py-2 text-center text-xs uppercase tracking-widest underline">View cart</Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
