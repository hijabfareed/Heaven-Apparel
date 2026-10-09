// CartDrawer: the bag that slides in from the right.
// It reads everything from StoreContext, so it needs NO props.

import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import FabricSwatch from './FabricSwatch'
import QuantityStepper from './QuantityStepper'
import FreeShipBar from './FreeShipBar'
import { useStore } from '../context/StoreContext'
import { rs } from '../utils/format'

export default function CartDrawer() {
  const { drawerOpen, closeDrawer, lines, subtotal, setQty, removeFromCart, count } = useStore()
  const closeRef = useRef(null) // a ref gives us direct access to a DOM element

  // While the drawer is open: close on Escape, move focus to the close button,
  // and stop the page behind from scrolling.
  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (e) => e.key === 'Escape' && closeDrawer()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    // The function returned from useEffect is a CLEANUP: it runs when the drawer
    // closes, undoing everything above so nothing leaks.
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [drawerOpen, closeDrawer])

  return (
    <>
      <div className={`scrim ${drawerOpen ? 'is-open' : ''}`} onClick={closeDrawer} aria-hidden="true" />
      <aside
        className={`drawer ${drawerOpen ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        aria-hidden={!drawerOpen}
        // `inert` stops keyboard focus from reaching a hidden drawer
        inert={!drawerOpen ? '' : undefined}
      >
        <header className="drawer-head">
          <h2>Your bag{count > 0 && <span className="drawer-count"> ({count})</span>}</h2>
          <button ref={closeRef} type="button" className="icon-btn" onClick={closeDrawer} aria-label="Close bag">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        {lines.length === 0 ? (
          // Empty state: say what to do next, not just "empty"
          <div className="drawer-empty">
            <p>Your bag is empty. Start with this season's cloth.</p>
            <Link to="/shop?sort=new" className="btn" onClick={closeDrawer}>
              Shop new arrivals
            </Link>
          </div>
        ) : (
          <>
            <FreeShipBar />
            <ul className="drawer-lines">
              {lines.map(({ key, product, qty, size }) => (
                <li key={key} className="drawer-line">
                  <Link to={`/product/${product.id}`} className="drawer-thumb" onClick={closeDrawer}>
                    <FabricSwatch product={product} />
                  </Link>
                  <div className="drawer-info">
                    <Link to={`/product/${product.id}`} onClick={closeDrawer} className="drawer-name">
                      {product.name}
                    </Link>
                    <p className="pcard-meta">
                      {product.colorName}
                      {size && `, size ${size}`}
                    </p>
                    <div className="drawer-row">
                      <QuantityStepper value={qty} onChange={(n) => setQty(key, n)} label={`Quantity of ${product.name}`} />
                      <span className="price-now">{rs(product.salePrice * qty)}</span>
                    </div>
                    <button type="button" className="link-btn" onClick={() => removeFromCart(key)}>
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="drawer-foot">
              <p className="drawer-sub">
                <span>Subtotal</span>
                <strong>{rs(subtotal)}</strong>
              </p>
              <p className="muted small">Delivery is calculated at checkout. Cash on delivery available.</p>
              <Link to="/checkout" className="btn btn-block" onClick={closeDrawer}>
                Go to checkout
              </Link>
            </footer>
          </>
        )}
      </aside>
    </>
  )
}
