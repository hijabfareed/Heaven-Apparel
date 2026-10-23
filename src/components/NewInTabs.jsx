import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from './ProductCard'
import { products } from '../data/products'

const tabs = [
  { id: 'all', label: 'All New In' },
  { id: 'unstitched', label: 'Unstitched' },
  { id: 'pret', label: 'Luxury Pret' },
  { id: 'formal', label: 'Formals' },
  { id: 'shawl', label: 'Shawls' },
]

export default function NewInTabs() {
  const [active, setActive] = useState(tabs[0].id)
  const tabRefs = useRef({})

  const filtered = active === 'all'
    ? products.filter((p) => p.isNew || p.off === 0)
    : products.filter((p) => p.category === active)

  const items = filtered.slice(0, 8)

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

  const seeAllUrl = active === 'all' ? '/shop?sort=new' : `/shop?cat=${active}&sort=new`

  return (
    <section className="section new-arrivals-section" aria-labelledby="arrivals-title">
      <div className="container">
        <div className="module-header">
          <h2 id="arrivals-title" className="module-title">NEW ARRIVALS</h2>
          <p className="module-subtitle">Freshly unveiled couture silhouettes &amp; signature season drops</p>
        </div>

        <div className="tabs" role="tablist" aria-label="New arrivals category" onKeyDown={onKeyDown}>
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
              className={`tab ${active === t.id ? 'is-active' : ''}`}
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

        <div className="module-footer-action">
          <Link to={seeAllUrl} className="btn btn-outline-wide">
            View All New Arrivals
          </Link>
        </div>
      </div>
    </section>
  )
}
