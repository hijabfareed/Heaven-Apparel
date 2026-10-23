// pages/Cart.jsx
// PURPOSE: the full Cart page: every line with quantity controls, an order
// summary with subtotal, shipping and total, and a (demo) checkout button.
//
// DATA FLOW: all numbers come from CartContext, which joins the saved cart
// lines with products from data/products.js and adds them up with reduce().
import { Link } from 'react-router-dom'
import { ArrowLeft, Lock, ShoppingBag, Trash2 } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { formatPrice } from '../utils/format'
import PageHeader from '../components/ui/PageHeader'
import QuantityStepper from '../components/ui/QuantityStepper'
import SmartImage from '../components/ui/SmartImage'
import useDocumentTitle from '../hooks/useDocumentTitle'

export default function Cart() {
  const { items, count, subtotal, shipping, total, amountToFreeShipping, updateQty, removeItem, clearCart } = useCart()
  const { showToast } = useToast()
  useDocumentTitle('Your Bag')

  const handleCheckout = () => {
    // No payment backend yet: confirm the order with a toast and empty the bag.
    showToast('Thank you! Your order has been placed (demo).')
    clearCart()
  }

  if (items.length === 0) {
    return (
      <>
        <PageHeader title="Your Bag" crumbs={[{ label: 'Bag' }]} />
        <div className="container-luxe flex flex-col items-center py-24 text-center">
          <ShoppingBag size={44} strokeWidth={1} className="text-champagne" />
          <p className="mt-5 font-serif text-3xl">Your bag is empty</p>
          <p className="mt-2 text-sm text-charcoal-muted">Pieces you add will appear here.</p>
          <Link to="/collections/all" className="btn-luxe mt-8">
            Continue shopping
          </Link>
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader title="Your Bag" text={`${count} ${count === 1 ? 'item' : 'items'}`} crumbs={[{ label: 'Bag' }]} />

      <div className="container-luxe grid gap-12 py-12 lg:grid-cols-12 lg:py-16">
        {/* Line items */}
        <div className="lg:col-span-8">
          <div className="hidden grid-cols-12 border-b border-charcoal pb-3 text-[11px] uppercase tracking-[0.2em] sm:grid">
            <span className="col-span-6">Product</span>
            <span className="col-span-3 text-center">Quantity</span>
            <span className="col-span-3 text-right">Total</span>
          </div>

          <ul className="divide-y divide-[#e6dfd2]">
            {items.map(({ product, size, qty }) => (
              <li key={`${product.slug}-${size}`} className="grid grid-cols-12 items-center gap-4 py-6">
                <div className="col-span-12 flex gap-4 sm:col-span-6">
                  <Link to={`/products/${product.slug}`} className="w-24 shrink-0">
                    <SmartImage src={product.images[0]} alt={product.name} className="aspect-portrait w-full object-cover" />
                  </Link>
                  <div>
                    <p className="eyebrow">{product.fabric}</p>
                    <Link to={`/products/${product.slug}`} className="font-serif text-xl">
                      {product.name}
                    </Link>
                    <p className="mt-1 text-xs text-charcoal-muted">Size: {size}</p>
                    <p className="mt-1 text-sm">{formatPrice(product.price)}</p>
                    <button
                      type="button"
                      onClick={() => removeItem(product.slug, size)}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs text-charcoal-muted hover:text-sale"
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>
                <div className="col-span-6 sm:col-span-3 sm:text-center">
                  <QuantityStepper value={qty} onChange={(n) => updateQty(product.slug, size, n)} />
                </div>
                <p className="col-span-6 text-right font-medium sm:col-span-3">{formatPrice(product.price * qty)}</p>
              </li>
            ))}
          </ul>

          <Link to="/collections/all" className="link-underline mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em]">
            <ArrowLeft size={14} /> Continue shopping
          </Link>
        </div>

        {/* Order summary */}
        <aside className="lg:col-span-4">
          <div className="bg-ivory p-8 lg:sticky lg:top-32">
            <h2 className="text-3xl">Order Summary</h2>
            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-charcoal-muted">Subtotal</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-charcoal-muted">Shipping</dt>
                <dd>{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd>
              </div>
              {amountToFreeShipping > 0 && (
                <p className="text-xs text-champagne-dark">Add {formatPrice(amountToFreeShipping)} more for free shipping.</p>
              )}
              <div className="flex justify-between border-t border-[#ddd4c4] pt-4 text-base">
                <dt className="font-medium">Total</dt>
                <dd className="font-serif text-2xl">{formatPrice(total)}</dd>
              </div>
            </dl>
            <button type="button" onClick={handleCheckout} className="btn-luxe mt-8 w-full">
              <Lock size={14} /> Checkout
            </button>
            <p className="mt-4 text-center text-xs text-charcoal-muted">Cards, bank transfer, cash on delivery or 3 installments.</p>
          </div>
        </aside>
      </div>
    </>
  )
}
