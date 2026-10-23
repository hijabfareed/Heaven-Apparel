// components/home/SaleSection.jsx
// PURPOSE: the lawn Sale section: a banner on the left and sale cards on the
// right, each card showing the struck-through old price and discount badge.
// DATA FLOW: products in the "sale" collection (getProductsByCollection) ->
// first four go into a ProductGrid. The badge and old price are drawn by
// ProductCard / PriceTag because those products have a compareAtPrice.
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { getProductsByCollection } from '../../data/products'
import { collections } from '../../data/collections'
import ProductGrid from '../ui/ProductGrid'
import SmartImage from '../ui/SmartImage'

// Computed once when the file loads (the data never changes while the app runs).
const saleProducts = getProductsByCollection('sale')
const saleCollection = collections.find((c) => c.slug === 'sale')

export default function SaleSection() {
  return (
    <section className="container-luxe py-20 lg:py-28">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Banner */}
        <div className="relative overflow-hidden lg:col-span-4">
          <SmartImage fallbackLabel="" src={saleCollection.image} alt="Lawn sale" className="h-full min-h-[420px] w-full object-cover" />
          <div className="absolute inset-0 bg-charcoal/45" />
          <div className="absolute inset-0 flex flex-col justify-end p-8 text-ivory">
            <p className="text-[11px] uppercase tracking-[0.3em] text-champagne-light">{saleCollection.tagline}</p>
            <h2 className="mt-3 text-5xl leading-none">
              The Lawn <em className="text-champagne-light">Sale</em>
            </h2>
            <p className="mt-4 text-sm text-ivory/80">Flat 20% off last season's lawn and jacquard. Pay in 3 interest-free installments.</p>
            <Link to="/collections/sale" className="btn-light-luxe mt-6 self-start">
              Shop the sale <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Four sale products */}
        <div className="min-w-0 lg:col-span-8">
          <ProductGrid products={saleProducts.slice(0, 4)} columns={2} />
        </div>
      </div>
    </section>
  )
}
