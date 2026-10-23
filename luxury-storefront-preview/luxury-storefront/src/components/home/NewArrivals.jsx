// components/home/NewArrivals.jsx
// PURPOSE: "New Arrivals" with tabs (Kehkashan | Wild Bloom | Summer Edition).
// Clicking a tab swaps the products shown in the slider.
//
// DATA FLOW: tab definitions from data/collections.js (newArrivalTabs) ->
// the active tab's collection slug -> getProductsByCollection() from
// data/products.js -> ProductSlider renders the cards.
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { newArrivalTabs } from '../../data/collections'
import { getProductsByCollection } from '../../data/products'
import SectionHeading from '../ui/SectionHeading'
import ProductSlider from '../ui/ProductSlider'

export default function NewArrivals() {
  const [activeTab, setActiveTab] = useState(newArrivalTabs[0].collection)

  // Recalculate the product list only when the active tab changes.
  const items = useMemo(() => getProductsByCollection(activeTab), [activeTab])

  return (
    <section className="container-luxe py-20 lg:py-28">
      <SectionHeading eyebrow="Just landed" title="New Arrivals">
        {/* Tabs. role="tablist" + aria-selected help screen readers. */}
        <div role="tablist" className="mt-4 flex flex-wrap justify-center gap-6 sm:gap-10">
          {newArrivalTabs.map((tab) => {
            const isActive = tab.collection === activeTab
            return (
              <button
                key={tab.label}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => setActiveTab(tab.collection)}
                className={`relative pb-2 text-xs font-medium uppercase tracking-[0.22em] transition-colors ${isActive ? 'text-charcoal' : 'text-charcoal-muted/70 hover:text-charcoal'}`}
              >
                {tab.label}
                {/* layoutId makes Framer Motion slide this underline from the old tab to the new one */}
                {isActive && <motion.span layoutId="tab-underline" className="absolute inset-x-0 -bottom-px h-px bg-champagne-dark" />}
              </button>
            )
          })}
        </div>
      </SectionHeading>

      {/* Cross-fade between tabs. key={activeTab} tells React it is a new element. */}
      <AnimatePresence mode="wait">
        <motion.div key={activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
          <ProductSlider products={items} />
        </motion.div>
      </AnimatePresence>

      <div className="mt-12 text-center">
        <Link to={`/collections/${activeTab}`} className="btn-outline-luxe">
          View collection <ArrowRight size={14} />
        </Link>
      </div>
    </section>
  )
}
