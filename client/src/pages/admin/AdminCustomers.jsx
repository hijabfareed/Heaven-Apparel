// ---------------------------------------------------------------------------
// AdminCustomers.jsx  (route: /admin/customers)
// Everyone who shops on the site: name, email, when they joined, how many
// orders they placed and what they have spent. A search box filters the list
// by name or email. Admin accounts are not listed.
// ---------------------------------------------------------------------------
import { useMemo, useState } from 'react';
import { fetchCustomers, deleteCustomer } from '../../services/adminCustomerService.js';
import { errorMessage } from '../../utils/format.js';
import useFetch from '../../hooks/useFetch.js';
import { formatDate, formatPrice } from '../../utils/format.js';
import Input from '../../components/ui/Input.jsx';
import Card from '../../components/ui/Card.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';

export default function AdminCustomers() {
  const { data: customers, loading, error } = useFetch(fetchCustomers, []);
  const [query, setQuery] = useState('');
  // ids deleted in this session (hidden from the list straight away)
  const [removed, setRemoved] = useState([]);
  const [actionError, setActionError] = useState('');
  const [deletingId, setDeletingId] = useState('');

  // Deletes one account after a confirmation. The server refuses customers with orders.
  const onDelete = async (c) => {
    if (!window.confirm(`Delete the account of ${c.name} (${c.email})? This cannot be undone.`)) return;
    setActionError('');
    setDeletingId(c._id);
    try {
      await deleteCustomer(c._id);
      setRemoved((ids) => [...ids, c._id]);
    } catch (err) {
      setActionError(errorMessage(err, 'Could not delete this account'));
    } finally {
      setDeletingId('');
    }
  };

  // filter: keep the customers whose name or email contains the search text
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!customers) return [];
    const visible = customers.filter((c) => !removed.includes(c._id));
    if (!q) return visible;
    return visible.filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
  }, [customers, query, removed]);

  return (
    <div>
      <h1 className="text-2xl uppercase tracking-luxe sm:text-3xl">Customers</h1>
      <p className="mt-1 text-sm text-ink-soft">
        {customers ? `${customers.length} ${customers.length === 1 ? 'customer' : 'customers'}` : 'Shoppers with an account'}
      </p>

      <div className="mt-6 max-w-sm">
        <Input label="Search" name="q" placeholder="Name or email" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {actionError && <p className="mt-4 text-sm text-sale" role="alert">{actionError}</p>}
      <Card className="mt-6 overflow-x-auto !p-0">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-ivory-200 bg-ivory-100 text-[11px] uppercase tracking-widest text-ink-muted">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-3 py-3">Signed in with</th>
              <th className="px-3 py-3">Joined</th>
              <th className="px-3 py-3 text-right">Orders</th>
              <th className="px-3 py-3 text-right">Total spent</th>
              <th className="px-4 py-3">Last order</th>
              <th className="px-4 py-3 text-right">Account</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={7} className="px-4 py-3"><Skeleton className="h-14 w-full" /></td></tr>
            )}
            {error && <tr><td colSpan={7} className="px-4 py-6 text-sale">{error}</td></tr>}
            {!loading && !error && shown.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-6 text-ink-soft">No customers match your search.</td></tr>
            )}
            {shown.map((c) => (
              <tr key={c._id} className="border-b border-ivory-200 last:border-0">
                <td className="px-4 py-3">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-ink-muted">{c.email}</p>
                </td>
                <td className="whitespace-nowrap px-3 py-3">{c.signInMethod === 'google' ? 'Google' : 'Email'}</td>
                <td className="whitespace-nowrap px-3 py-3">{formatDate(c.joinedAt)}</td>
                <td className="px-3 py-3 text-right">{c.orderCount}</td>
                <td className="whitespace-nowrap px-3 py-3 text-right">{formatPrice(c.totalSpent)}</td>
                <td className="whitespace-nowrap px-4 py-3">{c.lastOrderAt ? formatDate(c.lastOrderAt) : '-'}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  {c.orderCount > 0 ? (
                    <span className="text-xs text-ink-muted">Has orders</span>
                  ) : (
                    <button
                      onClick={() => onDelete(c)}
                      disabled={deletingId === c._id}
                      className="text-xs uppercase tracking-widest text-sale underline hover:text-maroon disabled:opacity-50"
                    >
                      {deletingId === c._id ? 'Deleting...' : 'Delete'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
