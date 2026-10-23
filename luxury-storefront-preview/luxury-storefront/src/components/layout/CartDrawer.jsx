// components/layout/CartDrawer.jsx
// PURPOSE: the slide-in bag on the right. Lists items, lets you change
// quantity or remove, shows a free-shipping progress bar and the total.
// Built with React-Bootstrap's <Offcanvas>.
//
// DATA FLOW: everything comes from CartContext (items, totals, isCartOpen,
// closeCart, updateQty, removeItem). Changing qty here updates the context,
// which re-renders the header badge and the Cart page too.
import { Link } from 'react-router-dom'
import Offcanvas from 'react-bootstrap/Offcanvas'
import { ShoppingBag, Trash2, Truck } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { formatPrice } from '../../utils/format'
import { site } from '../../data/site'
import QuantityStepper from '../ui/QuantityStepper'
import SmartImage from '../ui/SmartImage'

export default function CartDrawer() {
  const { items, count, subtotal, amountToFreeShipping, isCartOpen, closeCart, updateQty, removeItem } = useCart()

  // Progress towards free shipping as a percentage (0 to 100).
  const progress = Math.min((subtotal / site.freeShippingThreshold) * 100, 100)

  return (
    <Offcanvas show={isCartOpen} onHide={closeCart} placement="end" className="bg-ivory-card">
      <Offcanvas.Header closeButton className="border-b border-[#e6dfd2] px-6 py-5">
        <Offcanvas.Title as="h2" className="font-serif text-3xl">
          Your Bag <span className="text-base text-charcoal-muted">({count})</span>
        </Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body className="flex flex-col p-0">
        {items.length === 0 ? (
          /* Empty state */
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <ShoppingBag size={40} strokeWidth={1} className="text-champagne" />
            <p className="font-serif text-2xl">Your bag is empty</p>
            <p className="text-sm text-charcoal-muted">Discover the new Kehkashan and Wild Bloom collections.</p>
            <Link to="/collections/all" onClick={closeCart} className="btn-luxe mt-2">
              Start shopping
            </Link>
          </div>
        ) : (
          <>
            {/* Free shipping progress */}
            <div className="border-b border-[#e6dfd2] px-6 py-4">
              <p className="flex items-center gap-2 text-xs text-charcoal-muted">
                <Truck size={16} className="text-champagne-dark" />
                {amountToFreeShipping > 0 ? (
                  <span>
                    Spend <strong className="text-charcoal">{formatPrice(amountToFreeShipping)}</strong> more for free shipping
                  </span>
                ) : (
                  <span className="text-charcoal">You have unlocked free shipping</span>
                )}
              </p>
              <div className="mt-3 h-1 w-full bg-ivory-deep">
                <div className="h-full bg-champagne transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>

            {/* Line items. key = slug + size because the same dress can be in the bag in two sizes. */}
            <ul className="flex-1 divide-y divide-[#e6dfd2] overflow-y-auto px-6">
              {items.map(({ product, size, qty }) => (
                <li key={`${product.slug}-${size}`} className="flex gap-4 py-5">
                  <Link to={`/products/${product.slug}`} onClick={closeCart} className="w-20 shrink-0">
                    <SmartImage src={product.images[0]} alt={product.name} className="aspect-portrait w-full object-cover" />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <p className="eyebrow">{product.fabric}</p>
                    <Link to={`/products/${product.slug}`} onClick={closeCart} className="font-serif text-lg leading-tight">
                      {product.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-charcoal-muted">Size: {size}</p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <QuantityStepper value={qty} onChange={(n) => updateQty(product.slug, size, n)} />
                      <p className="text-sm font-medium">{formatPrice(product.price * qty)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(product.slug, size)}
                    aria-label={`Remove ${product.name}`}
                    className="self-start p-1 text-charcoal-muted hover:text-sale"
                  >
                    <Trash2 size={16} strokeWidth={1.5} />
                  </button>
                </li>
              ))}
            </ul>

            {/* Footer with subtotal and buttons */}
            <div className="border-t border-[#e6dfd2] bg-ivory px-6 py-5">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.2em]">Subtotal</span>
                <span className="font-serif text-2xl">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-charcoal-muted">Shipping and taxes calculated at checkout.</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Link to="/cart" onClick={closeCart} className="btn-outline-luxe px-3">
                  View bag
                </Link>
                <Link to="/cart" onClick={closeCart} className="btn-luxe px-3">
                  Checkout
                </Link>
              </div>
            </div>
          </>
        )}
      </Offcanvas.Body>
    </Offcanvas>
  )
}
