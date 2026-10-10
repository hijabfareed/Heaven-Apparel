// SearchPanel: live search that opens under the header.
// As you type it filters the product list in memory and shows the top matches.
// Pressing Enter sends you to the Shop page with ?q=... to see ALL matches.

import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ProductImage from './ProductImage'
import { products, fabricById, categoryLabel } from '../data/products'
import { rs } from '../utils/format'

// Does a product match every word the user typed? (so "black linen" works)
export function matchesQuery(product, query) {
  const haystack = [
    product.name,
    product.colorName,
    product.sku,
    fabricById[product.fabric].label,
    categoryLabel(product.category),
  ]
    .join(' ')
    .toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word))
}

export default function SearchPanel({ onClose }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    inputRef.current?.focus() // ready to type as soon as it opens
  }, [])

  const matches = useMemo(
    () => (query.trim() ? products.filter((p) => matchesQuery(p, query)) : []),
    [query]
  )

  const submit = (e) => {
    e.preventDefault() // stop the browser's full page reload
    if (!query.trim()) return
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`)
    onClose()
  }

  return (
    <div className="search-panel">
      <form onSubmit={submit} role="search" className="container search-form">
        <label htmlFor="site-search" className="sr-only">
          Search products
        </label>
        <input
          id="site-search"
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by fabric, colour or style, for example black linen"
          autoComplete="off"
        />
        <button type="submit" className="btn">
          Search
        </button>
        <button type="button" className="link-btn" onClick={onClose}>
          Close
        </button>
      </form>

      {query.trim() && (
        <div className="container search-results" aria-live="polite">
          {matches.length === 0 ? (
            <p className="muted">No results for &ldquo;{query}&rdquo;. Try a colour or a fabric such as khaddar or lawn.</p>
          ) : (
            <>
              <ul>
                {matches.slice(0, 5).map((p) => (
                  <li key={p.id}>
                    <Link to={`/product/${p.id}`} onClick={onClose}>
                      <span className="search-thumb">
                        <ProductImage product={p} />
                      </span>
                      <span>
                        <strong>{p.name}</strong>
                        <br />
                        <span className="muted small">
                          {p.colorName} &ndash; {rs(p.salePrice)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {matches.length > 5 && (
                <Link to={`/shop?q=${encodeURIComponent(query.trim())}`} className="link-btn" onClick={onClose}>
                  See all {matches.length} results
                </Link>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
