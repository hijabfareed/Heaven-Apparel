// NewInTabs: "New in" products, one tab per category.
// Follows the WAI-ARIA tabs pattern: arrow keys move between tabs,
// only the active tab is in the Tab order, and the panel is labelled by its tab.

import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from './ProductCard'
import { products } from '../data/products'

const tabs = [
  { id: 'unstitched', label: 'Unstitched' },
  { id: 'pret', label: 'Ready to wear' },
  { id: 'formal', label: 'Formal' },
  { id: 'shawl', label: 'Shawls' },
]

export default function NewInTabs() {
  const [active, setActive] = useState(tabs[0].id)
  const tabRefs = useRef({})

  // New arrivals first, then the rest of the category, 10 per tab (two desktop rows)
  const items = products
    .filter((p) => p.category === active)
    .sort((a, b) => Number(b.isNew) - Number(a.isNew) || a.order - b.order)
    .slice(0, 10)

  const onKeyDown = (e) => {
    const i = tabs.findIndex((t) => t.id === active)
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    let next
    if (step) next = tabs[(i + step + tabs.length) % tabs.length]
    if (e.key === 'Home') next = tabs[0]
    if (e.key === 'End') next = tabs[tabs.length - 1]
    if (!next) return
    e.preventDefault()
    setActive(next.id)
    tabRefs.current[next.id]?.focus()
  }

  return (
    <section className="section" aria-labelledby="arrivals-title">
      <div className="container">
        <div className="section-head">
          <h2 id="arrivals-title">New this season</h2>
          <Link to={`/shop?cat=${active}&sort=new`} className="link-btn">
            See all {tabs.find((t) => t.id === active).label.toLowerCase()}
          </Link>
        </div>

        <div className="tabs" role="tablist" aria-label="Category" onKeyDown={onKeyDown}>
          {tabs.map((t) => (
            <button
              key={t.id}
              ref={(el) => (tabRefs.current[t.id] = el)}
              type="button"
              role="tab"
              id={`newin-tab-${t.id}`}
              aria-selected={active === t.id}
              aria-controls="newin-panel"
              tabIndex={active === t.id ? 0 : -1}
              className="tab"
              onClick={() => setActive(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div id="newin-panel" role="tabpanel" aria-labelledby={`newin-tab-${active}`} className="grid">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  )
}
