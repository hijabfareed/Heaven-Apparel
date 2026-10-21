// ---------------------------------------------------------------------------
// ProductListing.jsx
// One page component for three routes:
//   /category/:slug     products of a category
//   /collection/:slug   products of a seasonal collection
//   /search?q=...       full-text search results (Day 16)
// ALL filter state lives in the URL query string (?size=M&color=Black&page=2)
// so pages can be bookmarked, shared and the back button works.
// ---------------------------------------------------------------------------
import { useMemo, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { fetchProducts, fetchCategory } from '../services/productService.js';
import { useCollections } from '../context/ContentContext.jsx';
import { SORT_OPTIONS } from '../data/constants.js';
import { productTypeLabels } from '../data/site.js';
import useFetch from '../hooks/useFetch.js';
import Container from '../components/ui/Container.jsx';
import ProductCard from '../components/product/ProductCard.jsx';
import FilterPanel from '../components/product/FilterPanel.jsx';
import Pagination from '../components/product/Pagination.jsx';
import { ProductCardSkeleton } from '../components/ui/Skeleton.jsx';
import { FilterIcon, CloseIcon } from '../components/ui/Icons.jsx';

const PAGE_SIZE = 12;
// "a,b" -> ['a','b'] ; "" -> []
const toList = (v) => (v ? v.split(',').filter(Boolean) : []);

export default function ProductListing({ mode }) {
  const { slug } = useParams();
  const { bySlug: collectionBySlug } = useCollections(); // names and taglines are editable in Admin > Site content
  const [params, setParams] = useSearchParams();
  // useState: whether the mobile filter drawer is open
  const [drawerOpen, setDrawerOpen] = useState(false);

  // ---- read filters from the URL ----
  const q = params.get('q') || '';
  const sizes = toList(params.get('size'));
  const colors = toList(params.get('color'));
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const type = params.get('type') || ''; // quick filter from the menu (shawl, poncho, coat, cap)
  const sort = params.get('sort') || (mode === 'search' && q ? 'relevance' : 'newest');
  const page = Math.max(parseInt(params.get('page'), 10) || 1, 1);

  // Change some params at once. Empty values are removed; page resets to 1
  // unless the patch itself sets the page.
  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => {
      if (v === '' || v === null || v === undefined) next.delete(k);
      else next.set(k, String(v));
    });
    if (!('page' in patch)) next.delete('page');
    setParams(next, { replace: false });
  };
  const clearFilters = () => {
    const next = new URLSearchParams();
    if (q) next.set('q', q);
    if (type) next.set('type', type); // the menu's quick filter stays
    setParams(next);
  };
  const hasFilters = Boolean(sizes.length || colors.length || minPrice || maxPrice);

  // ---- heading info ----
  // useFetch: category details (name + description) for the page heading
  const categoryState = useFetch(
    () => (mode === 'category' ? fetchCategory(slug) : Promise.resolve(null)),
    [mode, slug]
  );
  const collection = mode === 'collection' ? collectionBySlug[slug] : null;
  const title =
    mode === 'search' ? (q ? `Results for "${q}"` : 'Search') : collection?.name || categoryState.data?.name || 'Shop';
  const description = collection?.tagline || categoryState.data?.description || '';
  // a sub-category's page links back to its parent; a parent's page links to its sub-categories
  const parent = mode === 'category' ? categoryState.data?.parent : null;
  const subCategories = mode === 'category' ? categoryState.data?.children || [] : [];

  // ---- load products whenever any filter changes ----
  const query = useMemo(
    () => ({
      category: mode === 'category' ? slug : undefined,
      collection: mode === 'collection' ? slug : undefined,
      q: mode === 'search' ? q : undefined,
      type: type || undefined,
      size: sizes.join(','),
      color: colors.join(','),
      minPrice,
      maxPrice,
      sort,
      page,
      limit: PAGE_SIZE,
    }),
    // useMemo: rebuilds the query object only when its inputs actually change
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mode, slug, q, params.toString()]
  );
  const { data, loading, error } = useFetch(() => fetchProducts(query), [JSON.stringify(query)]);

  const products = data?.products || [];
  const pagination = data?.pagination;

  // Remove one active filter value (used by the chips above the grid)
  const removeValue = (key, list, value) => update({ [key]: list.filter((v) => v !== value).join(',') });

  const filterPanel = (
    <FilterPanel
      sizes={sizes}
      colors={colors}
      minPrice={minPrice}
      maxPrice={maxPrice}
      hasFilters={hasFilters}
      onChange={update}
      onClear={clearFilters}
    />
  );

  return (
    <Container className="py-10 sm:py-14">
      {/* Heading + breadcrumb */}
      <div className="mb-8 text-center">
        <p className="text-[11px] uppercase tracking-widest text-ink-muted">
          <Link to="/" className="hover:text-gold">Home</Link> /{' '}
          {parent && (
            <>
              <Link to={`/category/${parent.slug}`} className="hover:text-gold">{parent.name}</Link> /{' '}
            </>
          )}
          {title}
        </p>
        <h1 className="mt-3 text-3xl uppercase tracking-luxe sm:text-4xl">{title}</h1>
        <span className="gold-rule" />
        {description && <p className="mx-auto mt-3 max-w-xl text-sm text-ink-soft">{description}</p>}

        {/* Sub-category links (e.g. Winter Wear -> Winter Essentials) */}
        {subCategories.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <span className="text-[11px] uppercase tracking-widest text-ink-muted">Also in {title}:</span>
            {/* subCategories.map: one pill link per sub-category */}
            {subCategories.map((c) => (
              <Link
                key={c.slug}
                to={`/category/${c.slug}`}
                className="border border-maroon px-5 py-2 text-xs font-medium uppercase tracking-widest text-maroon transition-colors hover:bg-maroon hover:text-ivory"
              >
                {c.name}
              </Link>
            ))}
          </div>
        )}
        {/* Quick filter chosen from the menu (e.g. Ponchos) with a way to show everything again */}
        {type && (
          <div className="mt-5 flex items-center justify-center gap-3 text-xs">
            <span className="uppercase tracking-widest text-ink-muted">Showing:</span>
            <button
              onClick={() => update({ type: '' })}
              className="flex items-center gap-1 bg-ivory-100 px-3 py-1.5 uppercase tracking-widest text-maroon"
              aria-label={`Show everything in ${title}`}
            >
              {productTypeLabels[type] || type} <CloseIcon className="h-3 w-3" />
            </button>
          </div>
        )}
        {parent && (
          <p className="mt-4 text-xs">
            <Link to={`/category/${parent.slug}`} className="uppercase tracking-widest text-ink-soft underline hover:text-gold">
              &larr; Back to {parent.name}
            </Link>
          </p>
        )}
      </div>

      {/* Toolbar: filter button (mobile), count, sort */}
      <div className="flex items-center justify-between gap-3 border-y border-ivory-200 py-3">
        <button
          onClick={() => setDrawerOpen(true)}
          className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest lg:hidden"
        >
          <FilterIcon className="h-4 w-4" /> Filters{hasFilters ? ` (${sizes.length + colors.length + (minPrice || maxPrice ? 1 : 0)})` : ''}
        </button>
        <p className="hidden text-sm text-ink-soft lg:block">
          {pagination ? `${pagination.total} product${pagination.total === 1 ? '' : 's'}` : ''}
        </p>
        <label className="flex items-center gap-2 text-xs uppercase tracking-widest">
          <span className="hidden sm:inline text-ink-muted">Sort by</span>
          <select
            value={sort}
            onChange={(e) => update({ sort: e.target.value === 'newest' ? '' : e.target.value })}
            className="border border-ivory-200 bg-white px-3 py-2 text-xs normal-case tracking-normal focus:border-maroon focus:outline-none"
          >
            {mode === 'search' && q && <option value="relevance">Most relevant</option>}
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-6 grid gap-10 lg:grid-cols-[250px_1fr]">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block">{filterPanel}</aside>

        <div>
          {/* Active filter chips */}
          {hasFilters && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {sizes.map((s) => (
                <button key={`s-${s}`} onClick={() => removeValue('size', sizes, s)}
                  className="flex items-center gap-1 bg-ivory-100 px-3 py-1.5 text-xs">
                  Size {s} <CloseIcon className="h-3 w-3" />
                </button>
              ))}
              {colors.map((c) => (
                <button key={`c-${c}`} onClick={() => removeValue('color', colors, c)}
                  className="flex items-center gap-1 bg-ivory-100 px-3 py-1.5 text-xs">
                  {c} <CloseIcon className="h-3 w-3" />
                </button>
              ))}
              {(minPrice || maxPrice) && (
                <button onClick={() => update({ minPrice: '', maxPrice: '' })}
                  className="flex items-center gap-1 bg-ivory-100 px-3 py-1.5 text-xs">
                  Rs. {minPrice || '0'} to {maxPrice || 'any'} <CloseIcon className="h-3 w-3" />
                </button>
              )}
            </div>
          )}

          {error && <p className="py-16 text-center text-sale">{error}</p>}

          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>

          {!loading && !error && products.length === 0 && (
            <div className="py-20 text-center">
              <p className="font-serif text-xl">No pieces match your selection.</p>
              <p className="mt-2 text-sm text-ink-soft">Try removing a filter to see more.</p>
              {hasFilters && (
                <button onClick={clearFilters} className="mt-5 border border-maroon px-6 py-3 text-xs uppercase tracking-widest text-maroon">
                  Clear filters
                </button>
              )}
            </div>
          )}

          {pagination && (
            <Pagination
              page={pagination.page}
              pages={pagination.pages}
              onPage={(n) => {
                update({ page: n === 1 ? '' : n });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button aria-label="Close filters" onClick={() => setDrawerOpen(false)} className="absolute inset-0 animate-fade-in bg-black/50" />
          <div className="absolute right-0 top-0 flex h-full w-[88%] max-w-sm animate-slide-left flex-col bg-ivory shadow-drawer">
            <div className="flex items-center justify-between border-b border-ivory-200 px-5 py-4">
              <h2 className="text-lg uppercase tracking-luxe">Filters</h2>
              <button onClick={() => setDrawerOpen(false)} aria-label="Close filters"><CloseIcon /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-5">{filterPanel}</div>
            <div className="border-t border-ivory-200 p-4">
              <button onClick={() => setDrawerOpen(false)}
                className="w-full bg-maroon py-3 text-xs font-medium uppercase tracking-widest text-ivory">
                Show {pagination ? pagination.total : ''} results
              </button>
            </div>
          </div>
        </div>
      )}
    </Container>
  );
}
