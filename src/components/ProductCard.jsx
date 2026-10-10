// ProductCard: one product in any grid (home, shop, related items).
// It receives a single product object as a PROP and renders it.
// Reusable component = one place to change how every product looks.

import { Link } from 'react-router-dom'
import ProductImage from './ProductImage'
import { useStore } from '../context/StoreContext'
import { fabricById, categoryLabel } from '../data/products'
import { rs } from '../utils/format'

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlist } = useStore()
  const wished = wishlist.includes(product.id)
  const url = `/product/${product.id}`

  return (
    <article className="pcard">
      <div className="pcard-media">
        <Link to={url} aria-label={`View ${product.name} in ${product.colorName}`}>
          <ProductImage product={product} />
        </Link>

        {/* Sale tag is a sewn-on label shape; "New" is a quiet text tag */}
        {product.off > 0 ? (
          <span className="tag tag-sale">&minus;{product.off}%</span>
        ) : (
          product.isNew && <span className="tag tag-new">New</span>
        )}

        <button
          type="button"
          className={`wish ${wished ? 'is-on' : ''}`}
          onClick={() => toggleWishlist(product.id)}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path
              d="M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7.5 2.7c0 5.4-7.5 10-7.5 10z"
              fill={wished ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div className="pcard-body">
        <h3 className="pcard-name">
          <Link to={url}>{product.name}</Link>
        </h3>
        <p className="pcard-meta">
          {product.colorName}, {categoryLabel(product.category).toLowerCase()}
        </p>
        <p className="price">
          <span className="price-now">{rs(product.salePrice)}</span>
          {product.off > 0 && <s className="price-was">{rs(product.price)}</s>}
        </p>
        {/* Stitched pieces need a size first, so the card sends people to the product page */}
        {product.sizes.length > 0 ? (
          <Link to={url} className="btn btn-small" aria-label={`Choose a size for ${product.name}`}>
            Choose size
          </Link>
        ) : (
          <button type="button" className="btn btn-small" onClick={() => addToCart(product.id)}>
            Add to bag
          </button>
        )}
      </div>
    </article>
  )
}
