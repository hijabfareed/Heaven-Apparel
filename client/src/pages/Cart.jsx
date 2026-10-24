// ---------------------------------------------------------------------------
// Cart.jsx  (route: /cart)
// Full cart page: item list with quantity controls on the left, order totals
// and the checkout button on the right.
// ---------------------------------------------------------------------------
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatPrice } from '../utils/format.js';
import Container from '../components/ui/Container.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import CartLine from '../components/cart/CartLine.jsx';

export default function Cart() {
  const { items, itemCount, subtotal, shipping, total, updateQuantity, removeItem, clearCart } = useCart();
  const { shopper: user } = useAuth();

  if (items.length === 0) {
    return (
      <Container className="py-24 text-center">
        <h1 className="text-3xl uppercase tracking-luxe">Your cart</h1>
        <p className="mt-4 text-ink-soft">Your cart is empty.</p>
        <div className="mt-8"><Button to="/category/new-arrivals">Continue shopping</Button></div>
      </Container>
    );
  }

  return (
    <Container className="py-10 sm:py-14">
      <h1 className="text-center text-3xl uppercase tracking-luxe">Your cart</h1>
      <span className="gold-rule" />

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <ul>
            {items.map((line) => (
              <CartLine key={line.key} line={line} onQuantity={updateQuantity} onRemove={removeItem} />
            ))}
          </ul>
          <button onClick={clearCart} className="mt-4 text-xs uppercase tracking-widest text-ink-muted underline hover:text-sale">
            Empty cart
          </button>
        </div>

        <Card className="h-fit">
          <h2 className="text-lg uppercase tracking-luxe">Order summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt>Items</dt><dd>{itemCount}</dd></div>
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd>{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd></div>
            <div className="flex justify-between border-t border-ivory-200 pt-3 text-base font-medium">
              <dt>Total</dt><dd>{formatPrice(total)}</dd>
            </div>
          </dl>
          <div className="mt-6"><Button to="/checkout" fullWidth size="lg">Proceed to checkout</Button></div>
          {!user && (
            <p className="mt-3 text-center text-xs text-ink-soft">You will be asked to log in or create an account to place your order.</p>
          )}
          <p className="mt-3 text-center text-xs text-ink-muted">Cash on Delivery available nationwide.</p>
        </Card>
      </div>
    </Container>
  );
}
