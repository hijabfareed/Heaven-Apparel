// components/layout/SearchOverlay.jsx
// PURPOSE: the full-screen search that slides down from the top. Results update
// live as you type; pressing Enter opens the full Search page.
//
// DATA FLOW: Layout owns "open" -> we keep the typed text in state ->
// useDebounce waits for a pause in typing -> utils/search.js filters products
// -> useMemo remembers the results until the debounced text changes.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Search, X } from 'lucide-react'
import useDebounce from '../../hooks/useDebounce'
import { searchProducts } from '../../utils/search'
import { formatPrice } from '../../utils/format'
import SmartImage from '../ui/SmartImage'

const POPULAR = ['Organza', 'Raw Silk', 'Kaftan', 'Lawn', 'Bridal']

export default function SearchOverlay({ open, onClose }) {
  const [query, setQuery] = useState('')
  const debounced = useDebounce(query, 200)
  const navigate = useNavigate()
  // useRef gives us a box that survives re-renders. Here it holds the <input>
  // DOM element so we can focus it when the overlay opens.
  const inputRef = useRef(null)

  // useMemo: re-run the search only when the debounced text changes, not on
  // every render.
  const results = useMemo(() => searchProducts(debounced), [debounced])

  // When the overlay opens: focus the input, stop the page behind from
  // scrolling, and listen for the Esc key. Cleanup undoes all three.
  useEffect(() => {
    if (!open) return undefined
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 150)
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(focusTimer)
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const goToResults = (text) => {
    if (!text.trim()) return
    // useNavigate() returns a function that changes the URL from code.
    navigate(`/search?q=${encodeURIComponent(text.trim())}`)
    onClose()
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    goToResults(query)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[1055] flex flex-col bg-charcoal/40 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          {/* Panel: stopPropagation so clicks inside do not close the overlay */}
          <motion.div
            className="max-h-[90vh] overflow-y-auto bg-ivory-card shadow-soft"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="container-luxe py-8 sm:py-12">
              <div className="flex items-center justify-between">
                <p className="eyebrow">Search the store</p>
                <button type="button" onClick={onClose} aria-label="Close search" className="p-2">
                  <X size={22} strokeWidth={1.5} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-4 border-b border-charcoal pb-3">
                <Search size={22} strokeWidth={1.5} className="shrink-0 text-charcoal-muted" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for organza, kaftan, bridal..."
                  className="w-full bg-transparent font-serif text-2xl outline-none placeholder:text-charcoal-muted/50 sm:text-4xl"
                  aria-label="Search products"
                />
              </form>

              {/* Before typing: popular searches. After typing: results. */}
              {!debounced.trim() ? (
                <div className="mt-8">
                  <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-charcoal-muted">Popular searches</p>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="border border-[#ddd4c4] px-4 py-2 text-xs uppercase tracking-[0.15em] transition hover:border-charcoal"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-8">
                  <p className="mb-5 text-[11px] uppercase tracking-[0.2em] text-charcoal-muted">
                    {results.length} {results.length === 1 ? 'result' : 'results'}
                  </p>
                  <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
                    {/* slice(0, 6) shows only the first six matches here */}
                    {results.slice(0, 6).map((p) => (
                      <Link key={p.id} to={`/products/${p.slug}`} onClick={onClose} className="group">
                        <div className="aspect-portrait overflow-hidden bg-ivory-deep">
                          <SmartImage src={p.images[0]} alt={p.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        </div>
                        <p className="eyebrow mt-3">{p.fabric}</p>
                        <p className="font-serif text-lg">{p.name}</p>
                        <p className="text-xs text-charcoal-muted">{formatPrice(p.price)}</p>
                      </Link>
                    ))}
                  </div>
                  {results.length > 0 && (
                    <button type="button" onClick={() => goToResults(query)} className="btn-outline-luxe mt-8">
                      View all results <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
