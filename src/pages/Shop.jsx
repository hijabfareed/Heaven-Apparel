// ============================================================
// Shop page: filters, sorting and search over the product list.
// ============================================================
// KEY IDEA: the filter state lives in the URL query string (?cat=pret&sort=new),
// NOT in useState. Why?
//   - A filtered view can be shared or bookmarked.
//   - The browser Back button works.
//   - Header links like "Ready to wear" just point to ?cat=pret and this page reacts.
//
// DATA FLOW:
//   URL query -> read with useSearchParams -> filter + sort `products` -> render grid
//   user clicks a filter -> we UPDATE the query string -> React Router re-renders this page

import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import SaleTags from '../components/SaleTags'
import { matchesQuery } from '../components/SearchPanel'
import { products, categories, fabrics, fabricById, workTypes, categoryLabel } from '../data/products'
import { useStore } from '../context/StoreContext'
import { toList } from '../utils/format'

// Products shown per "Show more" step. Keeps the first paint light on phones.
const PAGE = 12

const sorts = [
  { id: 'featured', label: 'Featured' },
  { id: 'new', label: 'Newest first' },
  { id: 'price-asc', label: 'Price, low to high' },
  { id: 'price-desc', label: 'Price, high to low' },
  { id: 'discount', label: 'Biggest discount' },
]

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const { wishlist } = useStore()
  const [filtersOpen, setFiltersOpen] = useState(false) // mobile only
  const [shown, setShown] = useState(PAGE)

  // ---- Read the current filters from the URL ----
  const cat = params.get('cat') || ''
  const selectedWorks = toList(params.get('work'))
  const selectedFabrics = toList(params.get('fabric'))
  const pieces = params.get('pieces') || ''
  const onSale = params.get('sale') === '1'
  const off = Number(params.get('off')) || 0
  const q = params.get('q') || ''
  const saved = params.get('saved') === '1'
  const min = params.get('min') || ''
  const max = params.get('max') || ''
  const sort = params.get('sort') || 'featured'

  // ---- Helpers that WRITE filters back to the URL ----
  // Copy the current params, change one key, and save. An empty value removes the key.
  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value === '' || value == null) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true }) // replace: don't fill Back-button history with every click
  }
  // For multi-select filters (fabric, work): add the value if absent, remove if present
  const toggleInList = (key, value) => {
    const current = toList(params.get(key))
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
    setParam(key, next.join(','))
  }
  const clearAll = () => setParams({}, { replace: true })

  // ---- Apply filters then sort ----
  // useMemo: recompute only when the URL (or wishlist) changes, not on every render.
  const results = useMemo(() => {
    const priceMin = Number(min) || 0
    const priceMax = Number(max) || Infinity
    // Each .filter() condition must be true for the product to stay in the list
    const list = products.filter(
      (p) =>
        (!cat || p.category === cat) &&
        (selectedWorks.length === 0 || selectedWorks.includes(p.work)) &&
        (selectedFabrics.length === 0 || selectedFabrics.includes(p.fabric)) &&
        (!pieces || String(p.pieces) === pieces) &&
        (!onSale || p.off > 0) &&
        (!off || p.off === off) &&
        (!saved || wishlist.includes(p.id)) &&
        p.salePrice >= priceMin &&
        p.salePrice <= priceMax &&
        (!q || matchesQuery(p, q))
    )
    // .sort mutates, so we sort a COPY of the filtered list.
    // The comparison function returns negative/zero/positive to order two items.
    const sorted = [...list]
    if (sort === 'new') sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.order - a.order)
    if (sort === 'price-asc') sorted.sort((a, b) => a.salePrice - b.salePrice)
    if (sort === 'price-desc') sorted.sort((a, b) => b.salePrice - a.salePrice)
    if (sort === 'discount') sorted.sort((a, b) => b.off - a.off)
    return sorted
  }, [params.toString(), wishlist]) // eslint-disable-line react-hooks/exhaustive-deps

  // New filters mean a new list: start again from the first page
  useEffect(() => setShown(PAGE), [params.toString()]) // eslint-disable-line react-hooks/exhaustive-deps

  // One removable chip per active filter, so people can see and undo what they picked
  const chips = [
    cat && { label: categoryLabel(cat), remove: () => setParam('cat', '') },
    ...selectedFabrics.map((f) => ({ label: fabricById[f]?.short ?? f, remove: () => toggleInList('fabric', f) })),
    ...selectedWorks.map((w) => ({ label: w, remove: () => toggleInList('work', w) })),
    pieces && { label: `${pieces} piece`, remove: () => setParam('pieces', '') },
    onSale && { label: 'On sale', remove: () => setParam('sale', '') },
    off && { label: `${off}% off`, remove: () => setParam('off', '') },
    (min || max) && {
      label: `Rs. ${min || 0} to ${max || 'any'}`,
      remove: () => {
        const next = new URLSearchParams(params)
        next.delete('min')
        next.delete('max')
        setParams(next, { replace: true })
      },
    },
    q && { label: `"${q}"`, remove: () => setParam('q', '') },
    saved && { label: 'Wishlist', remove: () => setParam('saved', '') },
  ].filter(Boolean)

  const activeCount = [cat, pieces, onSale && '1', off && '1', min, max, q, saved && '1', ...selectedWorks, ...selectedFabrics].filter(Boolean).length

  // Heading adapts to what the person is looking at
  const title = saved ? 'Your wishlist' : q ? `Results for "${q}"` : cat ? categoryLabel(cat) : onSale ? 'Sale' : 'All products'

  return (
    <>
    {/* Sale landing: the discount tags sit above the grid until a level is picked */}
    {onSale && !off && <SaleTags />}
    <div className="container shop">
      <header className="shop-head">
        <h1>{title}</h1>
        <p className="muted" role="status">
          {results.length} {results.length === 1 ? 'product' : 'products'}
        </p>
      </header>

      <div className="shop-bar">
        <button type="button" className="btn btn-ghost filters-toggle" onClick={() => setFiltersOpen((o) => !o)} aria-expanded={filtersOpen} aria-controls="filters">
          Filters{activeCount > 0 && ` (${activeCount})`}
        </button>
        <label className="sort">
          <span>Sort by</span>
          <select value={sort} onChange={(e) => setParam('sort', e.target.value === 'featured' ? '' : e.target.value)}>
            {sorts.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="shop-layout">
        <aside id="filters" className={`filters ${filtersOpen ? 'is-open' : ''}`} aria-label="Filters">
          <fieldset>
            <legend>Category</legend>
            <label>
              <input type="radio" name="cat" checked={cat === ''} onChange={() => setParam('cat', '')} /> All
            </label>
            {categories.map((c) => (
              <label key={c.id}>
                <input type="radio" name="cat" checked={cat === c.id} onChange={() => setParam('cat', c.id)} /> {c.label}{' '}
                <span className="muted">({products.filter((p) => p.category === c.id).length})</span>
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Fabric</legend>
            {fabrics.map((f) => (
              <label key={f.id}>
                <input type="checkbox" checked={selectedFabrics.includes(f.id)} onChange={() => toggleInList('fabric', f.id)} /> {f.short}
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Work</legend>
            {workTypes.map((w) => (
              <label key={w}>
                <input type="checkbox" checked={selectedWorks.includes(w)} onChange={() => toggleInList('work', w)} /> {w}
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Pieces</legend>
            {['', '1', '2', '3'].map((n) => (
              <label key={n || 'any'}>
                <input type="radio" name="pieces" checked={pieces === n} onChange={() => setParam('pieces', n)} /> {n === '' ? 'Any' : `${n} piece`}
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Price (Rs.)</legend>
            <div className="range">
              <label>
                <span className="sr-only">Minimum price</span>
                <input type="number" inputMode="numeric" min="0" placeholder="Min" value={min} onChange={(e) => setParam('min', e.target.value)} />
              </label>
              <span aria-hidden="true">to</span>
              <label>
                <span className="sr-only">Maximum price</span>
                <input type="number" inputMode="numeric" min="0" placeholder="Max" value={max} onChange={(e) => setParam('max', e.target.value)} />
              </label>
            </div>
          </fieldset>

          <label className="check-row">
            <input type="checkbox" checked={onSale} onChange={(e) => setParam('sale', e.target.checked ? '1' : '')} /> On sale only
          </label>

          {activeCount > 0 && (
            <button type="button" className="link-btn" onClick={clearAll}>
              Clear all filters
            </button>
          )}
        </aside>

        <div className="shop-results">
          {chips.length > 0 && (
            <ul className="chips" aria-label="Active filters">
              {chips.map((c) => (
                <li key={c.label}>
                  <button type="button" className="chip" onClick={c.remove} aria-label={`Remove filter: ${c.label}`}>
                    {c.label}
                    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {results.length === 0 ? (
            // Empty state: explain and offer the way out
            <div className="empty">
              <h2>{saved ? 'Nothing saved yet' : 'No products match these filters'}</h2>
              <p>{saved ? 'Tap the heart on any product to keep it here.' : 'Remove a filter or two to see more.'}</p>
              {saved ? (
                <Link to="/shop" className="btn">
                  Browse all products
                </Link>
              ) : (
                <button type="button" className="btn" onClick={clearAll}>
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-shop">
                {results.slice(0, shown).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              {results.length > shown && (
                <div className="more-row">
                  <p className="muted small">
                    Showing {shown} of {results.length}
                  </p>
                  <progress value={shown} max={results.length} aria-hidden="true" />
                  <button type="button" className="btn btn-ghost" onClick={() => setShown((n) => n + PAGE)}>
                    Show more
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
    </>
  )
}
