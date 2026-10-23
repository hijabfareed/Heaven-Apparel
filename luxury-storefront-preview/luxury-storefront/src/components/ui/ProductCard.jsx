// components/ui/ProductCard.jsx
// PURPOSE: the product tile used in every grid and slider.
// Layout (top to bottom): portrait photo (second photo on hover, wishlist heart,
// sale / installment badges, quick-add bar), fabric label, name, category tag,
// price or "Inquire on WhatsApp", size chips.
//
// DATA FLOW:
//   parent passes one product object (from data/products.js)
//   -> useWishlist() for the heart, useCart() + useToast() for quick add
//   -> utils/whatsapp.js builds the inquiry link when there is no price.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, MessageCircle, Plus } from 'lucide-react'
import SmartImage from './SmartImage'
import PriceTag from './PriceTag'
import { isOnSale } from '../../data/products'
import { categoryName } from '../../data/collections'
import { discountPercent } from '../../utils/format'
import { whatsappProductLink } from '../../utils/whatsapp'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'
import { useToast } from '../../context/ToastContext'

export default function ProductCard({ product }) {
  const { addItem, openCart } = useCart()
  const { has, toggle } = useWishlist()
  const { showToast } = useToast()
  // Show the size picker over the photo after clicking "Quick add".
  const [pickingSize, setPickingSize] = useState(false)

  const url = `/products/${product.slug}`
  const wished = has(product.slug)
  const onSale = isOnSale(product)
  const hasPrice = product.price !== null

  // Add a size to the bag, confirm with a toast and open the drawer.
  const quickAdd = (size) => {
    addItem(product.slug, size, 1)
    setPickingSize(false)
    showToast(`${product.name} (${size}) added to your bag`)
    openCart()
  }

  const handleQuickAddClick = () => {
    // Only one size? Add it straight away. Otherwise ask which size.
    if (product.sizes.length === 1) quickAdd(product.sizes[0])
    else setPickingSize(true)
  }

  const handleWishlist = () => {
    toggle(product.slug)
    showToast(wished ? `${product.name} removed from wishlist` : `${product.name} saved to wishlist`)
  }

  return (
    <article className="group" onMouseLeave={() => setPickingSize(false)}>
      {/* ---------- Image area ---------- */}
      <div className="relative aspect-portrait overflow-hidden bg-ivory-deep">
        <Link to={url} aria-label={product.name}>
          {/* First photo: zooms slightly on hover */}
          <SmartImage
            src={product.images[0]}
            alt={product.name}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
          />
          {/* Second photo: invisible until hover, then fades in on top */}
          {product.images[1] && (
            <SmartImage
              src={product.images[1]}
              alt={`${product.name} alternate view`}
              className="absolute inset-0 h-full w-full object-cover !opacity-0 transition-opacity duration-700 group-hover:!opacity-100"
            />
          )}
        </Link>

        {/* Badges in the top-left corner */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {onSale && (
            <span className="bg-sale px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-white">
              -{discountPercent(product.price, product.compareAtPrice)}%
            </span>
          )}
          {product.installments && (
            <span className="bg-ivory/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal">
              Pay in 3
            </span>
          )}
          {!hasPrice && (
            <span className="bg-charcoal/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.15em] text-ivory">
              Made to order
            </span>
          )}
        </div>

        {/* Wishlist heart in the top-right corner */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={wished}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-ivory/90 text-charcoal shadow-sm transition hover:scale-110"
        >
          <Heart size={16} strokeWidth={1.5} className={wished ? 'fill-sale text-sale' : ''} />
        </button>

        {/* Quick-add bar: slides up from the bottom on hover (always visible on touch screens) */}
        <div className="absolute inset-x-3 bottom-3 translate-y-0 opacity-100 transition-all duration-300 lg:translate-y-3 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100">
          {hasPrice ? (
            <button type="button" onClick={handleQuickAddClick} className="btn-light-luxe w-full whitespace-nowrap px-2 py-3 text-[10px] shadow-soft sm:text-xs">
              <Plus size={14} /> Quick add
            </button>
          ) : (
            <a href={whatsappProductLink(product)} target="_blank" rel="noreferrer" className="btn-whatsapp w-full whitespace-nowrap px-2 py-3 text-[10px] sm:text-xs">
              <MessageCircle size={14} /> Inquire
            </a>
          )}
        </div>

        {/* Size picker panel, animated in and out with Framer Motion */}
        <AnimatePresence>
          {pickingSize && (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="absolute inset-x-0 bottom-0 bg-ivory-card/95 p-4 backdrop-blur"
            >
              <p className="mb-3 text-center text-[10px] uppercase tracking-[0.2em] text-charcoal-muted">Select size</p>
              <div className="flex flex-wrap justify-center gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => quickAdd(size)}
                    className="min-w-[42px] border border-charcoal px-3 py-2 text-xs transition hover:bg-charcoal hover:text-ivory"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ---------- Text area ---------- */}
      <div className="pt-4">
        <p className="eyebrow">{product.fabric}</p>
        <div className="mt-1.5 flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
          <h3 className="font-serif text-xl leading-snug">
            <Link to={url} className="hover:text-champagne-dark">
              {product.name}
            </Link>
          </h3>
          <span className="mt-1 border border-[#e6dfd2] px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-charcoal-muted">
            {categoryName(product.category)}
          </span>
        </div>

        <div className="mt-2">
          {hasPrice ? (
            <PriceTag product={product} />
          ) : (
            <a
              href={whatsappProductLink(product)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1f7a4d] hover:underline"
            >
              <MessageCircle size={14} /> Inquire on WhatsApp
            </a>
          )}
        </div>

        {/* Size chips */}
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Available sizes">
          {product.sizes.map((size) => (
            <li key={size} className="border border-[#e6dfd2] px-2 py-0.5 text-[11px] text-charcoal-muted">
              {size}
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
