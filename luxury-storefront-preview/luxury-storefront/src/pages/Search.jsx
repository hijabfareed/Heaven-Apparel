// pages/Search.jsx
// PURPOSE: the full search results page at /search?q=organza.
// DATA FLOW: the query lives in the URL (?q=...) so results can be bookmarked
// and shared. useSearchParams() reads and writes it; utils/search.js filters
// the products; ProductGrid shows them.
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search as SearchIcon } from 'lucide-react'
import { searchProducts } from '../utils/search'
import ProductGrid from '../components/ui/ProductGrid'
import { Breadcrumbs } from '../components/ui/PageHeader'
import useDocumentTitle from '../hooks/useDocumentTitle'

export default function Search() {
  // useSearchParams works like useState, but for the "?q=" part of the URL.
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  // Local copy of the input so typing does not change the URL on every key.
  const [input, setInput] = useState(query)

  const results = useMemo(() => searchProducts(query), [query])
  useDocumentTitle(query ? `Search: ${query}` : 'Search')

  const handleSubmit = (e) => {
    e.preventDefault()
    setParams(input.trim() ? { q: input.trim() } : {})
  }

  return (
    <>
      <section className="border-b border-[#e6dfd2] bg-ivory py-14">
        <div className="container-luxe text-center">
          <Breadcrumbs crumbs={[{ label: 'Search' }]} />
          <h1 className="mt-4 text-5xl">Search</h1>
          <form onSubmit={handleSubmit} className="mx-auto mt-8 flex max-w-xl items-center gap-3 border-b border-charcoal pb-2">
            <SearchIcon size={20} strokeWidth={1.5} />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Search by name, fabric or collection"
              className="w-full bg-transparent py-2 font-serif text-2xl outline-none placeholder:text-charcoal-muted/50"
              aria-label="Search products"
            />
            <button type="submit" className="text-xs uppercase tracking-[0.2em]">
              Search
            </button>
          </form>
        </div>
      </section>

      <div className="container-luxe py-12">
        {query && (
          <p className="mb-8 text-sm text-charcoal-muted">
            {results.length} {results.length === 1 ? 'result' : 'results'} for <strong className="text-charcoal">"{query}"</strong>
          </p>
        )}
        {query && results.length === 0 && (
          <p className="py-16 text-center font-serif text-3xl">Nothing found. Try "silk", "lawn" or "bridal".</p>
        )}
        {!query && <p className="py-16 text-center text-sm text-charcoal-muted">Type something above to search the collection.</p>}
        {results.length > 0 && <ProductGrid products={results} />}
      </div>
    </>
  )
}
