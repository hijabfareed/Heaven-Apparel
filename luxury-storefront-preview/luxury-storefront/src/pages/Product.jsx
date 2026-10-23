// pages/Product.jsx
// PURPOSE: the product detail page: gallery with zoom, fabric label, name,
// price, size selector, quantity, add to bag, wishlist, "Inquire on WhatsApp",
// description accordion and related products.
//
// DATA FLOW:
//   URL /products/:slug -> useParams() -> getProductBySlug() from data/products.js
//   -> local state for the chosen size and quantity
//   -> "Add to bag" calls addItem() in CartContext (header badge + drawer update)
//   -> heart calls toggle() in WishlistContext
//   -> getRelatedProducts() fills the "You may also like" slider.
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CreditCard, Heart, MessageCircle, Ruler, ShoppingBag, Truck } from 'lucide-react'
import { getProductBySlug, getRelatedProducts, isOnSale } from '../data/products'
import { categoryName, collections } from '../data/collections'
import { formatPrice, installmentAmount } from '../utils/format'
import { whatsappProductLink } from '../utils/whatsapp'
import { site } from '../data/site'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useToast } from '../context/ToastContext'
import useSimulatedLoading from '../hooks/useSimulatedLoading'
import useDocumentTitle from '../hooks/useDocumentTitle'
import ImageGallery from '../components/product/ImageGallery'
import ProductAccordion from '../components/product/ProductAccordion'
import SizeGuideModal from '../components/product/SizeGuideModal'
import PriceTag from '../components/ui/PriceTag'
import ProductSlider from '../components/ui/ProductSlider'
import SectionHeading from '../components/ui/SectionHeading'
import QuantityStepper from '../components/ui/QuantityStepper'
import { Breadcrumbs } from '../components/ui/PageHeader'
import NotFound from './NotFound'

export default function Product() {
  const { slug } = useParams()
  const product = getProductBySlug(slug)
  const loading = useSimulatedLoading(slug, 450)

  const { addItem, openCart } = useCart()
  const { has, toggle } = useWishlist()
  const { showToast } = useToast()

  // The chosen size (null = none yet). Products with one size get it pre-selected below.
  const [size, setSize] = useState(null)
  const [qty, setQty] = useState(1)
  const [sizeError, setSizeError] = useState(false)
  const [showSizeGuide, setShowSizeGuide] = useState(false)

  useDocumentTitle(product ? product.name : 'Product not found')

  // Reset choices whenever we move to a different product (slug changes).
  useEffect(() => {
    setSize(product && product.sizes.length === 1 ? product.sizes[0] : null)
    setQty(1)
    setSizeError(false)
  }, [slug]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!product) return <NotFound />

  const hasPrice = product.price !== null
  const wished = has(product.slug)
  const related = getRelatedProducts(product, 8)
  // The first collection this product belongs to, for the breadcrumb.
  const mainCollection = collections.find((c) => c.slug === product.collections[0])

  const handleAddToBag = () => {
    if (!size) {
      setSizeError(true) // ask the shopper to pick a size first
      return
    }
    addItem(product.slug, size, qty)
    showToast(`${product.name} (${size}) added to your bag`)
    openCart()
  }

  const handleWishlist = () => {
    toggle(product.slug)
    showToast(wished ? 'Removed from wishlist' : 'Saved to wishlist')
  }

  return (
    <div className="container-luxe py-8 lg:py-12">
      <Breadcrumbs
        className="mb-8 justify-start"
        crumbs={[
          { label: mainCollection.name, to: `/collections/${mainCollection.slug}` },
          { label: product.name },
        ]}
      />

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        {/* ---------- Left: gallery (or its skeleton) ---------- */}
        <div className="min-w-0 lg:col-span-7">
          {loading ? (
            <div className="grid gap-4 lg:grid-cols-[88px_1fr]">
              <div className="hidden flex-col gap-3 lg:flex">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="skeleton aspect-portrait w-full" />
                ))}
              </div>
              <div className="skeleton aspect-portrait w-full" />
            </div>
          ) : (
            <ImageGallery images={product.images} name={product.name} />
          )}
        </div>

        {/* ---------- Right: details. Sticky so it stays visible while scrolling photos. ---------- */}
        <motion.div
          className="min-w-0 lg:col-span-5"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <div className="lg:sticky lg:top-32">
            <p className="eyebrow">{product.fabric}</p>
            <h1 className="mt-2 text-5xl leading-tight">{product.name}</h1>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="border border-[#e6dfd2] px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] text-charcoal-muted">
                {categoryName(product.category)}
              </span>
              <span className="border border-[#e6dfd2] px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] text-charcoal-muted">
                {mainCollection.name}
              </span>
            </div>

            <div className="mt-6">
              {hasPrice ? (
                <PriceTag product={product} size="lg" />
              ) : (
                <p className="font-serif text-2xl">Price on request</p>
              )}
              {product.installments && (
                <p className="mt-2 flex items-center gap-2 text-sm text-charcoal-muted">
                  <CreditCard size={16} className="text-champagne-dark" />
                  Or pay in 3 installments of <strong className="text-charcoal">{formatPrice(installmentAmount(product.price))}</strong>
                </p>
              )}
              {isOnSale(product) && <p className="mt-1 text-xs text-sale">Sale ends soon. Final sale, no exchanges.</p>}
            </div>

            {/* Size selector */}
            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em]">
                  Size{size && <span className="ml-2 text-charcoal-muted">: {size}</span>}
                </p>
                <button type="button" onClick={() => setShowSizeGuide(true)} className="link-underline flex items-center gap-1.5 text-xs text-charcoal-muted">
                  <Ruler size={14} /> Size guide
                </button>
              </div>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Choose a size">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={size === s}
                    onClick={() => {
                      setSize(s)
                      setSizeError(false)
                    }}
                    className={`min-w-[52px] border px-4 py-3 text-sm transition ${size === s ? 'border-charcoal bg-charcoal text-ivory' : 'border-[#ddd4c4] hover:border-charcoal'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              {sizeError && <p className="mt-2 text-xs text-sale">Please choose a size.</p>}
            </div>

            {/* Actions */}
            <div className="mt-8 space-y-3">
              {hasPrice && (
                <div className="flex gap-3">
                  <QuantityStepper value={qty} onChange={setQty} />
                  <button type="button" onClick={handleAddToBag} className="btn-luxe flex-1">
                    <ShoppingBag size={16} /> Add to bag
                  </button>
                </div>
              )}
              <div className="flex gap-3">
                <a href={whatsappProductLink(product)} target="_blank" rel="noreferrer" className="btn-whatsapp flex-1">
                  <MessageCircle size={16} /> Inquire on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={handleWishlist}
                  aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                  aria-pressed={wished}
                  className="flex w-14 items-center justify-center border border-[#ddd4c4] transition hover:border-charcoal"
                >
                  <Heart size={18} strokeWidth={1.5} className={wished ? 'fill-sale text-sale' : ''} />
                </button>
              </div>
              {!hasPrice && (
                <p className="text-xs leading-relaxed text-charcoal-muted">
                  This piece is made to order. Our stylists will share pricing, fabric swatches and delivery timelines on WhatsApp.
                </p>
              )}
            </div>

            <p className="mt-6 flex items-center gap-2 text-xs text-charcoal-muted">
              <Truck size={16} className="text-champagne-dark" /> Free shipping on orders above {formatPrice(site.freeShippingThreshold)}
            </p>

            <ProductAccordion product={product} />
          </div>
        </motion.div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-24 border-t border-[#e6dfd2] pt-20">
          <SectionHeading eyebrow="Complete the look" title="You May Also Like" />
          <ProductSlider products={related} />
        </section>
      )}

      <SizeGuideModal show={showSizeGuide} onHide={() => setShowSizeGuide(false)} />
    </div>
  )
}
