// pages/Shop.jsx
// PURPOSE: the Collection / Shop page. One component serves every listing URL:
//   /collections/all          every product
//   /collections/kehkashan    a seasonal collection (product.collections contains it)
//   /collections/formals      a category (product.category equals it)
// It adds filters (category, fabric, size, price), sorting and "Load more".
//
// DATA FLOW:
//   URL :slug (useParams) -> findGroup() in data/collections.js tells us if it is
//   a collection or category -> base list from data/products.js -> filters and
//   sort (kept in state) -> useMemo produces the visible list -> ProductGrid.
import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import Offcanvas from 'react-bootstrap/Offcanvas'
import { SlidersHorizontal, X } from 'lucide-react'
import { products, allFabrics, allSizes } from '../data/products'
import { categories, collections, findGroup, priceRanges, sortOptions } from '../data/collections'
import FilterPanel from '../components/shop/FilterPanel'
import ProductGrid from '../components/ui/ProductGrid'
import { Breadcrumbs } from '../components/ui/PageHeader'
import SmartImage from '../components/ui/SmartImage'
import useSimulatedLoading from '../hooks/useSimulatedLoading'
import useDocumentTitle from '../hooks/useDocumentTitle'
import NotFound from './NotFound'

const PAGE_SIZE = 8
const EMPTY_FILTERS = { category: [], fabric: [], size: [], price: [] }

export default function Shop() {
  // useParams() reads the ":slug" part of the URL. /shop has no slug, so default to 'all'.
  const { slug = 'all' } = useParams()
  const group = slug === 'all' ? null : findGroup(slug)
  const isCategoryPage = categories.some((c) => c.slug === slug)
  const isCollectionPage = collections.some((c) => c.slug === slug)

  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [sort, setSort] = useState('newest')
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const loading = useSimulatedLoading(slug)

  useDocumentTitle(group ? group.name : 'Shop All')

  // When the slug changes (user picked another collection), reset everything.
  useEffect(() => {
    setFilters(EMPTY_FILTERS)
    setVisible(PAGE_SIZE)
  }, [slug])

  // STEP 1: the products that belong on this page before any filter.
  const baseProducts = useMemo(() => {
    if (isCollectionPage) return products.filter((p) => p.collections.includes(slug))
    if (isCategoryPage) return products.filter((p) => p.category === slug)
    return products
  }, [slug, isCollectionPage, isCategoryPage])

  // Filter options and counts based on what is actually on this page.
  // reduce() builds an object like { 'Cotton Lawn': 3, 'Chiffon': 2 }.
  const { options, counts } = useMemo(() => {
    const countBy = (key) =>
      baseProducts.reduce((acc, p) => {
        acc[p[key]] = (acc[p[key]] || 0) + 1
        return acc
      }, {})
    return {
      options: {
        fabrics: allFabrics.filter((f) => baseProducts.some((p) => p.fabric === f)),
        sizes: allSizes.filter((s) => baseProducts.some((p) => p.sizes.includes(s))),
      },
      counts: { category: countBy('category'), fabric: countBy('fabric') },
    }
  }, [baseProducts])

  // STEP 2: apply filters, STEP 3: sort. useMemo means this only re-runs when
  // the base list, filters or sort change, not on every render.
  const filtered = useMemo(() => {
    const ranges = priceRanges.filter((r) => filters.price.includes(r.id))

    const result = baseProducts.filter((p) => {
      // An empty filter group means "do not filter by this".
      if (filters.category.length && !filters.category.includes(p.category)) return false
      if (filters.fabric.length && !filters.fabric.includes(p.fabric)) return false
      if (filters.size.length && !p.sizes.some((s) => filters.size.includes(s))) return false
      if (ranges.length) {
        if (p.price === null) return false // "price on request" items have no price to compare
        if (!ranges.some((r) => p.price >= r.min && p.price < r.max)) return false
      }
      return true
    })

    // sort() changes the array it is called on, so we sort a copy ([...result]).
    // Items without a price always go to the end when sorting by price.
    const byPrice = (a, b, direction) => {
      if (a.price === null) return 1
      if (b.price === null) return -1
      return direction * (a.price - b.price)
    }
    return [...result].sort((a, b) => {
      if (sort === 'price-asc') return byPrice(a, b, 1)
      if (sort === 'price-desc') return byPrice(a, b, -1)
      // "newest": compare dates as strings; YYYY-MM-DD sorts correctly as text.
      return b.addedOn.localeCompare(a.addedOn)
    })
  }, [baseProducts, filters, sort])

  // Add or remove one value from one filter group.
  const toggleFilter = (groupName, value) => {
    setFilters((prev) => {
      const current = prev[groupName]
      const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
      // Computed key [groupName] replaces just that group, the spread keeps the others.
      return { ...prev, [groupName]: next }
    })
    setVisible(PAGE_SIZE) // go back to the first "page" whenever filters change
  }

  // Flatten the filters object into a list of chips, e.g. [{group:'fabric', value:'Chiffon'}].
  // Object.entries gives [key, value] pairs; flatMap maps and flattens in one step.
  const activeChips = Object.entries(filters).flatMap(([groupName, values]) =>
    values.map((value) => ({
      groupName,
      value,
      label: groupName === 'price' ? priceRanges.find((r) => r.id === value).label : groupName === 'category' ? findGroup(value).name : value,
    })),
  )

  // Unknown slug, e.g. /collections/does-not-exist
  if (slug !== 'all' && !group) return <NotFound />

  const filterPanel = (
    <FilterPanel filters={filters} onToggle={toggleFilter} options={options} counts={counts} showCategories={!isCategoryPage} />
  )

  return (
    <>
      {/* Banner: photo banner for collections/categories, plain title for "all" */}
      {group ? (
        <section className="relative h-[42vh] min-h-[300px] overflow-hidden bg-charcoal">
          <SmartImage fallbackLabel="" src={group.image} alt={group.name} eager className="h-full w-full object-cover opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 to-charcoal/10" />
          <div className="container-luxe absolute inset-x-0 bottom-0 pb-10 text-ivory">
            <Breadcrumbs className="justify-start text-ivory/70" crumbs={[{ label: 'Shop', to: '/collections/all' }, { label: group.name }]} />
            {group.tagline && <p className="mt-5 text-[11px] uppercase tracking-[0.3em] text-champagne-light">{group.tagline}</p>}
            <h1 className="mt-2 text-5xl sm:text-6xl">{group.name}</h1>
            {group.description && <p className="mt-3 max-w-2xl text-sm text-ivory/80">{group.description}</p>}
          </div>
        </section>
      ) : (
        <section className="border-b border-[#e6dfd2] bg-ivory py-14 text-center">
          <Breadcrumbs crumbs={[{ label: 'Shop All' }]} />
          <h1 className="mt-4 text-5xl sm:text-6xl">Shop All</h1>
          <p className="mt-3 text-sm text-charcoal-muted">Bridals, formals, pret and unstitched, all in one place.</p>
        </section>
      )}

      <div className="container-luxe py-10 lg:py-14">
        {/* Toolbar: result count, mobile filter button, sort */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#e6dfd2] pb-5">
          <button type="button" className="btn-outline-luxe px-4 py-2.5 lg:hidden" onClick={() => setShowMobileFilters(true)}>
            <SlidersHorizontal size={14} /> Filters {activeChips.length > 0 && `(${activeChips.length})`}
          </button>
          <p className="text-sm text-charcoal-muted">
            {filtered.length} {filtered.length === 1 ? 'style' : 'styles'}
          </p>
          <label className="flex items-center gap-3 text-xs uppercase tracking-[0.18em]">
            <span className="hidden sm:inline">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-luxe w-auto py-2 pr-8 text-xs uppercase tracking-[0.12em]">
              {sortOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Active filter chips */}
        {activeChips.length > 0 && (
          <div className="mb-8 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={`${chip.groupName}-${chip.value}`}
                type="button"
                onClick={() => toggleFilter(chip.groupName, chip.value)}
                className="inline-flex items-center gap-1.5 bg-ivory-deep px-3 py-1.5 text-xs"
              >
                {chip.label} <X size={12} />
              </button>
            ))}
            <button type="button" onClick={() => setFilters(EMPTY_FILTERS)} className="link-underline ml-2 text-xs uppercase tracking-[0.15em]">
              Clear all
            </button>
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-[240px_1fr] xl:gap-14">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-32">{filterPanel}</div>
          </aside>

          {/* min-w-0 lets this grid column shrink on small screens instead of overflowing */}
          <div className="min-w-0">
            {!loading && filtered.length === 0 ? (
              <div className="py-20 text-center">
                <p className="font-serif text-3xl">No styles match these filters</p>
                <button type="button" onClick={() => setFilters(EMPTY_FILTERS)} className="btn-outline-luxe mt-6">
                  Clear filters
                </button>
              </div>
            ) : (
              <ProductGrid products={filtered.slice(0, visible)} loading={loading} columns={3} skeletonCount={6} />
            )}

            {/* Load more: shows the next PAGE_SIZE products */}
            {!loading && visible < filtered.length && (
              <div className="mt-14 flex flex-col items-center gap-4">
                <p className="text-xs text-charcoal-muted">
                  Showing {visible} of {filtered.length}
                </p>
                <div className="h-px w-48 bg-ivory-deep">
                  <div className="h-full bg-charcoal" style={{ width: `${(visible / filtered.length) * 100}%` }} />
                </div>
                <button type="button" onClick={() => setVisible((v) => v + PAGE_SIZE)} className="btn-outline-luxe">
                  Load more
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filters in a React-Bootstrap Offcanvas */}
      <Offcanvas show={showMobileFilters} onHide={() => setShowMobileFilters(false)} placement="start" className="bg-ivory-card">
        <Offcanvas.Header closeButton className="border-b border-[#e6dfd2] px-6">
          <Offcanvas.Title as="h2" className="font-serif text-3xl">
            Filters
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="px-6">{filterPanel}</Offcanvas.Body>
        <div className="grid grid-cols-2 gap-3 border-t border-[#e6dfd2] p-4">
          <button type="button" className="btn-outline-luxe px-3" onClick={() => setFilters(EMPTY_FILTERS)}>
            Clear
          </button>
          <button type="button" className="btn-luxe px-3" onClick={() => setShowMobileFilters(false)}>
            Show {filtered.length}
          </button>
        </div>
      </Offcanvas>
    </>
  )
}
