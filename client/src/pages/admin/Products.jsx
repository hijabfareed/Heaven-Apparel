// ---------------------------------------------------------------------------
// Products.jsx  (route: /admin/products)
// Admin product list: a table with search, a category filter, pagination and
// per-row Edit / View / Delete. "Add product" opens the form page.
// Delete asks for confirmation in a small dialog first.
// Search and filters live in the URL (?q=...&category=...&page=2).
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { fetchAdminProducts, deleteProduct } from '../../services/adminProductService.js';
import { fetchCategories } from '../../services/productService.js';
import useFetch from '../../hooks/useFetch.js';
import useDebounce from '../../hooks/useDebounce.js';
import { formatPrice, errorMessage } from '../../utils/format.js';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Card from '../../components/ui/Card.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import Pagination from '../../components/product/Pagination.jsx';
import { SearchIcon, TrashIcon } from '../../components/ui/Icons.jsx';

export default function Products() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  // ---- filters from the URL ----
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const page = Math.max(parseInt(params.get('page'), 10) || 1, 1);

  // useState: the search box text (debounced into the URL), a "refresh" counter that
  // re-runs the query after a delete, the product pending deletion and messages
  const [search, setSearch] = useState(q);
  const [refresh, setRefresh] = useState(0);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState(location.state?.notice || '');
  const [problem, setProblem] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 400);

  // Change some URL params at once (empty values are removed; page resets to 1)
  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in patch)) next.delete('page');
    setParams(next, { replace: true });
  };

  // useEffect: push the debounced search text into the URL
  useEffect(() => {
    if (debouncedSearch !== q) update({ q: debouncedSearch });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // useEffect: show the "saved" notice once, then clear it from history state
  useEffect(() => {
    if (location.state?.notice) navigate(location.pathname + location.search, { replace: true, state: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categories = useFetch(fetchCategories, []);
  const { data, loading, error } = useFetch(
    () => fetchAdminProducts({ q, category, page, limit: 10 }),
    [q, category, page, refresh]
  );
  const products = data?.products || [];
  const pagination = data?.pagination;

  const confirmDelete = async () => {
    setDeleting(true);
    setProblem('');
    try {
      await deleteProduct(toDelete._id);
      setNotice(`"${toDelete.name}" was deleted.`);
      setToDelete(null);
      // go back a page if we just deleted the last row of the last page
      if (products.length === 1 && page > 1) update({ page: String(page - 1) });
      else setRefresh((n) => n + 1);
    } catch (err) {
      setProblem(errorMessage(err, 'Could not delete the product'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl uppercase tracking-luxe sm:text-3xl">Products</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {pagination ? `${pagination.total} product${pagination.total === 1 ? '' : 's'}` : 'Manage your catalogue'}
          </p>
        </div>
        <Button to="/admin/products/new">Add product</Button>
      </div>

      {notice && (
        <p className="mt-5 flex items-center justify-between border border-gold/50 bg-gold-50 px-4 py-3 text-sm" role="status">
          {notice}
          <button onClick={() => setNotice('')} className="ml-4 text-xs uppercase tracking-widest text-ink-muted hover:text-ink">Dismiss</button>
        </p>
      )}

      {/* ---- Filters ---- */}
      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_240px]">
        <label className="flex items-center gap-3 border border-ivory-200 bg-white px-4 py-3">
          <SearchIcon className="h-5 w-5 text-ink-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, fabric or description"
            aria-label="Search products"
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </label>
        <select
          value={category}
          onChange={(e) => update({ category: e.target.value })}
          aria-label="Filter by category"
          className="border border-ivory-200 bg-white px-4 py-3 text-sm focus:border-maroon focus:outline-none"
        >
          <option value="">All categories</option>
          {/* map: one option per category */}
          {(categories.data || []).map((c) => (
            <option key={c._id} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>

      {error && <p className="mt-6 text-sale">{error}</p>}

      {/* ---- Table ---- */}
      <Card className="mt-6 overflow-x-auto !p-0">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-ivory-200 bg-ivory-100 text-[11px] uppercase tracking-widest text-ink-muted">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-3 py-3">Category</th>
              <th className="px-3 py-3">Price</th>
              <th className="px-3 py-3">Stock</th>
              <th className="px-3 py-3">Tags</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="border-b border-ivory-200">
                  <td className="px-4 py-3" colSpan={6}><Skeleton className="h-14 w-full" /></td>
                </tr>
              ))}

            {!loading && products.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-14 text-center text-ink-soft">
                  No products found. {(q || category) && 'Try a different search or category.'}
                </td>
              </tr>
            )}

            {/* products.map: one table row per product */}
            {!loading &&
              products.map((p) => (
                <tr key={p._id} className="border-b border-ivory-200 last:border-0 hover:bg-ivory-100/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.images[0]} alt="" className="h-16 w-12 shrink-0 object-cover object-top" />
                      <div className="min-w-0">
                        <p className="font-serif text-base leading-tight">{p.name}</p>
                        <p className="truncate text-xs text-ink-muted">{p.fabric}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">{p.category?.name}</td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className={p.oldPrice ? 'text-sale' : ''}>{formatPrice(p.price)}</span>
                    {p.oldPrice > 0 && <span className="ml-2 text-xs text-ink-muted line-through">{formatPrice(p.oldPrice)}</span>}
                  </td>
                  <td className="px-3 py-3">
                    {p.stock === 0 ? (
                      <Badge tone="danger">Out</Badge>
                    ) : p.stock <= 5 ? (
                      <Badge tone="warning">{p.stock} left</Badge>
                    ) : (
                      <span>{p.stock}</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-1">
                      {p.isFeatured && <Badge tone="gold">Featured</Badge>}
                      {p.isNewArrival && <Badge tone="maroon">New</Badge>}
                      {p.isBestSeller && <Badge tone="success">Best seller</Badge>}
                      {p.isInquiryOnly && <Badge>WhatsApp</Badge>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-4 text-xs uppercase tracking-widest">
                      <Link to={`/admin/products/${p._id}/edit`} className="text-maroon hover:text-gold">Edit</Link>
                      <a href={`/product/${p.slug}`} target="_blank" rel="noreferrer" className="text-ink-soft hover:text-gold">View</a>
                      <button
                        onClick={() => { setProblem(''); setToDelete(p); }}
                        aria-label={`Delete ${p.name}`}
                        className="text-ink-muted hover:text-sale"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </Card>

      {pagination && (
        <Pagination page={pagination.page} pages={pagination.pages} onPage={(n) => update({ page: n === 1 ? '' : String(n) })} />
      )}

      {/* ---- Delete confirmation ---- */}
      {toDelete && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center px-4">
          <button aria-label="Cancel" onClick={() => !deleting && setToDelete(null)} className="absolute inset-0 bg-black/50" />
          <div role="alertdialog" aria-modal="true" className="relative w-full max-w-sm bg-ivory p-7 text-center shadow-soft">
            <img src={toDelete.images[0]} alt="" className="mx-auto h-24 w-[72px] object-cover object-top" />
            <h2 className="mt-4 text-xl">Delete {toDelete.name}?</h2>
            <p className="mt-2 text-sm text-ink-soft">
              This removes the product from the shop. Past orders keep their own copy of it. This cannot be undone.
            </p>
            {problem && <p className="mt-3 text-sm text-sale" role="alert">{problem}</p>}
            <div className="mt-6 flex justify-center gap-3">
              <Button variant="outline" size="sm" onClick={() => setToDelete(null)} disabled={deleting}>Cancel</Button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="bg-sale px-6 py-2 text-xs font-medium uppercase tracking-widest text-white transition hover:opacity-90 disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
