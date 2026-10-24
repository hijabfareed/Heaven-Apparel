// ---------------------------------------------------------------------------
// AdminCategories.jsx  (route: /admin/categories)
// Category management table: image, name, how many products it holds, display
// order and actions. Categories that still contain products cannot be deleted
// (move or delete the products first), and the built-in New Arrivals / Sale
// categories are protected. The shop menu reloads after every change.
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { fetchCategoriesWithCounts, deleteCategory } from '../../services/adminCategoryService.js';
import { useCategories } from '../../context/CategoriesContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import { errorMessage } from '../../utils/format.js';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Card from '../../components/ui/Card.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { TrashIcon } from '../../components/ui/Icons.jsx';

export default function AdminCategories() {
  const location = useLocation();
  const navigate = useNavigate();
  const { reload: reloadMenu } = useCategories();

  // useState: refresh counter (re-runs the query), the category pending deletion and messages
  const [refresh, setRefresh] = useState(0);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState(location.state?.notice || '');
  const [problem, setProblem] = useState('');

  // useEffect: show the "saved" notice once, then clear it from the history state
  useEffect(() => {
    if (location.state?.notice) navigate(location.pathname, { replace: true, state: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { data: categories, loading, error } = useFetch(fetchCategoriesWithCounts, [refresh]);

  const confirmDelete = async () => {
    setDeleting(true);
    setProblem('');
    try {
      await deleteCategory(toDelete._id);
      setNotice(`"${toDelete.name}" was deleted.`);
      setToDelete(null);
      setRefresh((n) => n + 1);
      reloadMenu(); // the shop menu and footer drop it too
    } catch (err) {
      setProblem(errorMessage(err, 'Could not delete the category')); // e.g. "3 products are still in ..."
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl uppercase tracking-luxe sm:text-3xl">Categories</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {categories ? `${categories.length} categories` : 'Organise your shop'}. They appear in the shop menu in this order.
          </p>
        </div>
        <Button to="/admin/categories/new">Add category</Button>
      </div>

      {notice && (
        <p className="mt-5 flex items-center justify-between border border-gold/50 bg-gold-50 px-4 py-3 text-sm" role="status">
          {notice}
          <button onClick={() => setNotice('')} className="ml-4 text-xs uppercase tracking-widest text-ink-muted hover:text-ink">Dismiss</button>
        </p>
      )}
      {error && <p className="mt-6 text-sale">{error}</p>}

      <Card className="mt-6 overflow-x-auto !p-0">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-ivory-200 bg-ivory-100 text-[11px] uppercase tracking-widest text-ink-muted">
            <tr>
              <th className="px-4 py-3">Category</th>
              <th className="px-3 py-3">Description</th>
              <th className="px-3 py-3">Products</th>
              <th className="px-3 py-3">Order</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="border-b border-ivory-200">
                  <td className="px-4 py-3" colSpan={5}><Skeleton className="h-14 w-full" /></td>
                </tr>
              ))}

            {/* categories.map: one row per category */}
            {!loading &&
              (categories || []).map((c) => (
                <tr key={c._id} className="border-b border-ivory-200 last:border-0 hover:bg-ivory-100/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={c.image} alt="" className="h-16 w-12 shrink-0 object-cover object-top" />
                      <div className="min-w-0">
                        <p className="font-serif text-base leading-tight">{c.name}</p>
                        <p className="text-xs text-ink-muted">/category/{c.slug}</p>
                        {c.filter !== 'none' && <Badge tone="gold" className="mt-1">Built-in</Badge>}
                        {c.parent && <Badge tone="maroon" className="mt-1">Sub-category of {c.parent.name}</Badge>}
                      </div>
                    </div>
                  </td>
                  <td className="max-w-[260px] px-3 py-3 text-ink-soft"><p className="line-clamp-2">{c.description || '-'}</p></td>
                  <td className="px-3 py-3">
                    <Link to={`/admin/products?category=${c.slug}`} className="hover:text-gold">{c.productCount}</Link>
                  </td>
                  <td className="px-3 py-3">{c.order}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-4 text-xs uppercase tracking-widest">
                      <Link to={`/admin/categories/${c._id}/edit`} className="text-maroon hover:text-gold">Edit</Link>
                      <Link to={`/category/${c.slug}`} target="_blank" className="text-ink-soft hover:text-gold">View</Link>
                      {c.filter === 'none' ? (
                        <button
                          onClick={() => { setProblem(''); setToDelete(c); }}
                          aria-label={`Delete ${c.name}`}
                          className="text-ink-muted hover:text-sale"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      ) : (
                        <span className="w-4" title="Built-in categories cannot be deleted" />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </Card>

      {/* ---- Delete confirmation ---- */}
      {toDelete && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center px-4">
          <button aria-label="Cancel" onClick={() => !deleting && setToDelete(null)} className="absolute inset-0 bg-black/50" />
          <div role="alertdialog" aria-modal="true" className="relative w-full max-w-sm bg-ivory p-7 text-center shadow-soft">
            <img src={toDelete.image} alt="" className="mx-auto h-24 w-[72px] object-cover object-top" />
            <h2 className="mt-4 text-xl">Delete {toDelete.name}?</h2>
            <p className="mt-2 text-sm text-ink-soft">
              {toDelete.productCount > 0
                ? `${toDelete.productCount} product${toDelete.productCount === 1 ? ' is' : 's are'} still in this category. Move or delete them first.`
                : 'This removes the category from the shop menu. It cannot be undone.'}
            </p>
            {problem && <p className="mt-3 text-sm text-sale" role="alert">{problem}</p>}
            <div className="mt-6 flex justify-center gap-3">
              <Button variant="outline" size="sm" onClick={() => setToDelete(null)} disabled={deleting}>Cancel</Button>
              <button
                onClick={confirmDelete}
                disabled={deleting || toDelete.productCount > 0}
                className="bg-sale px-6 py-2 text-xs font-medium uppercase tracking-widest text-white transition hover:opacity-90 disabled:opacity-40"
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
