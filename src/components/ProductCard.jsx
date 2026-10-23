// ProductCard: matching pk.zainabchottani.com product cards with fabric badge,
// category vendor, PKR pricing, and direct WhatsApp inquiry link.

import { Link } from 'react-router-dom'
import ProductImage from './ProductImage'
import { useStore } from '../context/StoreContext'
import { fabricById, categoryLabel } from '../data/products'
import { site } from '../data/site'
import { rs } from '../utils/format'

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlist } = useStore()
  const wished = wishlist.includes(product.id)
  const url = `/product/${product.id}`

  const fabricObj = fabricById[product.fabric]
  const fabricBadge = fabricObj ? fabricObj.label : 'Pure Fabric'
  const vendorLabel = categoryLabel(product.category)

  // Direct WhatsApp inquiry message URL matching pk.zainabchottani.com
  const waMsg = encodeURIComponent(
    `Hello Heaven Apparel, I am interested in inquiring about ${product.name} (${vendorLabel}) priced at ${rs(product.salePrice)}: http://localhost:5173/product/${product.id}`
  )
  const waUrl = `https://api.whatsapp.com/send?phone=${site.whatsapp}&text=${waMsg}`

  return (
    <article className="pcard">
      <div className="pcard-media">
        <Link to={url} aria-label={`View ${product.name} in ${product.colorName}`}>
          <ProductImage product={product} />
        </Link>

        {/* Fabric badge matching pk.zainabchottani.com */}
        <div className="pcard-fabric-badge">{fabricBadge}</div>

        {/* Sale / New Tag */}
        {product.off > 0 ? (
          <span className="tag tag-sale">&minus;{product.off}%</span>
        ) : (
          product.isNew && <span className="tag tag-new">New</span>
        )}

        {/* Wishlist Button */}
        <button
          type="button"
          className={`wish ${wished ? 'is-on' : ''}`}
          onClick={() => toggleWishlist(product.id)}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7.5 2.7c0 5.4-7.5 10-7.5 10z"
              fill={wished ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Quick action drawer button on hover */}
        <div className="pcard-quick-actions">
          {product.sizes.length > 0 ? (
            <Link to={url} className="pcard-quick-btn">
              Select Size
            </Link>
          ) : (
            <button type="button" className="pcard-quick-btn" onClick={() => addToCart(product.id)}>
              Add to Bag
            </button>
          )}
        </div>
      </div>

      <div className="pcard-body">
        <h3 className="pcard-name">
          <Link to={url}>{product.name}</Link>
        </h3>
        <p className="pcard-vendor">{vendorLabel}</p>
        <p className="price">
          <span className="price-now">{rs(product.salePrice)}</span>
          {product.off > 0 && <s className="price-was">{rs(product.price)}</s>}
        </p>
        
        {/* Direct WhatsApp inquiry action matching pk.zainabchottani.com */}
        <a
          href={waUrl}
          target="_blank"
          rel="noreferrer"
          className="pcard-whatsapp-link"
        >
          Inquire on WhatsApp
        </a>
      </div>
    </article>
  )
}
