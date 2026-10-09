// Product detail page.
// The URL is /product/ha-103. `useParams` pulls "ha-103" out of the URL,
// we look the product up in the data file, and render it.

import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import FabricSwatch from '../components/FabricSwatch'
import ProductCard from '../components/ProductCard'
import QuantityStepper from '../components/QuantityStepper'
import SizeChart from '../components/SizeChart'
import { getProduct, products, fabricById, categoryLabel } from '../data/products'
import { shipping, site } from '../data/site'
import { useStore } from '../context/StoreContext'
import { rs } from '../utils/format'
import NotFound from './NotFound'

export default function Product() {
  const { id } = useParams()
  const product = getProduct(id)
  const { addToCart, toggleWishlist, wishlist } = useStore()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [size, setSize] = useState('')
  const [sizeError, setSizeError] = useState(false)

  // Guard: a bad URL shouldn't crash the page
  if (!product) return <NotFound />

  const fabric = fabricById[product.fabric]
  const wished = wishlist.includes(product.id)
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4)

  const handleAdd = () => {
    // Stitched pieces can't go in the bag without a size
    if (product.sizes.length > 0 && !size) {
      setSizeError(true)
      document.getElementById('size-picker')?.querySelector('input')?.focus()
      return
    }
    addToCart(product.id, qty, size)
    setAdded(true)
    setTimeout(() => setAdded(false), 1800) // reset the button label after a moment
  }

  // A prefilled WhatsApp message so customers can ask about this exact item
  const waText = encodeURIComponent(
    `Hello, I'd like to ask about ${product.name} in ${product.colorName}${size ? `, size ${size}` : ''} (${product.sku}).`
  )

  return (
    <div className="container product">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link to="/">Home</Link> / <Link to={`/shop?cat=${product.category}`}>{categoryLabel(product.category)}</Link> / <span>{product.name}</span>
      </nav>

      <div className="product-grid">
        <div className="product-media">
          <FabricSwatch product={product} label={`${product.colorName} ${product.work.toLowerCase()} ${fabric.label}, all pieces shown`} />
        </div>

        <div className="product-info">
          <h1>{product.name}</h1>
          <p className="muted">
            {product.colorName}. Code {product.sku}.
          </p>

          <p className="price price-lg">
            <span className="price-now">{rs(product.salePrice)}</span>
            {product.off > 0 && (
              <>
                <s className="price-was">{rs(product.price)}</s>
                <span className="save">You save {rs(product.price - product.salePrice)}</span>
              </>
            )}
          </p>

          <section aria-labelledby="inbox">
            <h2 id="inbox" className="h-small">
              What you get
            </h2>
            <ul className="parts">
              {product.parts.map((part) => (
                <li key={part.part}>
                  <span>{part.part}</span>
                  <span className="muted">{part.detail}</span>
                </li>
              ))}
            </ul>
          </section>

          {product.sizes.length > 0 && (
            <fieldset id="size-picker" className="size-picker" aria-describedby={sizeError ? 'size-error' : undefined}>
              <legend>Size{size && `: ${size}`}</legend>
              {product.sizes.map((z) => (
                <label key={z}>
                  <input
                    type="radio"
                    name="size"
                    value={z}
                    checked={size === z}
                    onChange={() => {
                      setSize(z)
                      setSizeError(false)
                    }}
                  />
                  <span>{z}</span>
                </label>
              ))}
              {sizeError && (
                <p id="size-error" className="error" role="alert">
                  Choose a size to add this to your bag.
                </p>
              )}
            </fieldset>
          )}
          {product.sizes.length > 0 && <SizeChart />}

          <div className="buy-row">
            <QuantityStepper value={qty} onChange={(n) => setQty(Math.max(1, n))} />
            <button type="button" className="btn btn-lg" onClick={handleAdd}>
              {added ? 'Added to bag' : 'Add to bag'}
            </button>
            <button
              type="button"
              className={`icon-btn wish-inline ${wished ? 'is-on' : ''}`}
              onClick={() => toggleWishlist(product.id)}
              aria-pressed={wished}
              aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
            >
              <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                <path d="M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7.5 2.7c0 5.4-7.5 10-7.5 10z" fill={wished ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <a className="link-btn" href={`https://wa.me/${site.whatsapp}?text=${waText}`} target="_blank" rel="noreferrer">
            Ask about this on WhatsApp
          </a>

          {/* <details> gives us an accessible accordion with zero JavaScript */}
          <div className="accordion">
            <details open>
              <summary>About the fabric</summary>
              <p>{fabric.feel}</p>
              <p className="muted">
                {fabric.weight} weight. Best in {fabric.season.toLowerCase()}.
              </p>
            </details>
            <details>
              <summary>Care</summary>
              <p>{fabric.care}</p>
              <p className="muted">Colours may look slightly different on different screens.</p>
            </details>
            <details>
              <summary>Delivery and payment</summary>
              <p>
                Free delivery above {rs(shipping.freeOver)}, otherwise {rs(shipping.fee)}. Cash on delivery available across Pakistan.
              </p>
            </details>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section-tight" aria-labelledby="related">
          <h2 id="related">More in {categoryLabel(product.category).toLowerCase()}</h2>
          <div className="grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
