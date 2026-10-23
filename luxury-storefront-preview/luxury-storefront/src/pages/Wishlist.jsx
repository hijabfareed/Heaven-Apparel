// pages/Wishlist.jsx
// PURPOSE: shows every product the shopper has hearted.
// DATA FLOW: WishlistContext gives us "items" (full products looked up from
// data/products.js using the saved slugs) -> ProductGrid renders them.
// Un-hearting a card removes it from this page instantly, because the
// context changes and this component re-renders.
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useWishlist } from '../context/WishlistContext'
import PageHeader from '../components/ui/PageHeader'
import ProductGrid from '../components/ui/ProductGrid'
import useDocumentTitle from '../hooks/useDocumentTitle'

export default function Wishlist() {
  const { items, count, clear } = useWishlist()
  useDocumentTitle('Wishlist')

  return (
    <>
      <PageHeader eyebrow="Saved for later" title="Wishlist" crumbs={[{ label: 'Wishlist' }]} />
      <div className="container-luxe py-12 lg:py-16">
        {count === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <Heart size={44} strokeWidth={1} className="text-champagne" />
            <p className="mt-5 font-serif text-3xl">Your wishlist is empty</p>
            <p className="mt-2 text-sm text-charcoal-muted">Tap the heart on any piece to save it here.</p>
            <Link to="/collections/all" className="btn-luxe mt-8">
              Discover the collections
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8 flex items-center justify-between">
              <p className="text-sm text-charcoal-muted">{count} saved {count === 1 ? 'piece' : 'pieces'}</p>
              <button type="button" onClick={clear} className="link-underline text-xs uppercase tracking-[0.18em]">
                Clear wishlist
              </button>
            </div>
            <ProductGrid products={items} />
          </>
        )}
      </div>
    </>
  )
}
