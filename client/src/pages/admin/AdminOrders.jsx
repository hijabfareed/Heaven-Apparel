// ---------------------------------------------------------------------------
// AdminOrders.jsx  (route: /admin/orders)
// Orders table for admins: search (order number, customer name, phone), status
// tabs with counts, pagination and a status dropdown on every row that saves
// immediately. The order number opens the full order page.
// Search, status and page live in the URL (?q=...&status=Pending&page=2).
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchAdminOrders, setOrderStatus } from '../../services/adminOrderService.js';
import { fetchAdminStats } from '../../services/adminService.js';
import useFetch from '../../hooks/useFetch.js';
import useDebounce from '../../hooks/useDebounce.js';
import { formatDate, formatPrice, errorMessage } from '../../utils/format.js';
import Card from '../../components/ui/Card.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import Pagination from '../../components/product/Pagination.jsx';
import { StatusBadge, STATUSES, PaymentBadge, PAYMENT_LABELS } from '../../components/orders/OrderParts.jsx';
import { SearchIcon } from '../../components/ui/Icons.jsx';

const ORDER_STATUS_OPTIONS = [...STATUSES, 'Cancelled'];
const PAYMENT_STATUS_OPTIONS = ['Pending', 'Processing', 'Paid', 'Failed', 'Cancelled', 'Refunded'];
const GATEWAY_OPTIONS = ['COD', 'STRIPE', 'EASYPAISA'];

export default function AdminOrders() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const status = ORDER_STATUS_OPTIONS.includes(params.get('status')) ? params.get('status') : '';
  const paymentStatus = PAYMENT_STATUS_OPTIONS.includes(params.get('paymentStatus')) ? params.get('paymentStatus') : '';
  const gateway = GATEWAY_OPTIONS.includes(params.get('gateway')) ? params.get('gateway') : '';
  const page = Math.max(parseInt(params.get('page'), 10) || 1, 1);

  // useState: the search box text, the rows on screen (so one row can change without
  // reloading), which row is saving, a refresh counter and messages
  const [search, setSearch] = useState(q);
  const [rows, setRows] = useState([]);
  const [savingId, setSavingId] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [message, setMessage] = useState({ type: '', text: '' });
  const debouncedSearch = useDebounce(search.trim(), 400);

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

  const { data, loading, error } = useFetch(
    () => fetchAdminOrders({ q, status, paymentStatus, gateway, page, limit: 10 }),
    [q, status, paymentStatus, gateway, page, refresh]
  );
  const stats = useFetch(fetchAdminStats, [refresh]); // for the numbers on the status tabs
  const pagination = data?.pagination;

  // useEffect: copy the loaded orders into local state (so a row can be patched in place)
  useEffect(() => {
    setRows(data?.orders || []);
  }, [data]);

  const counts = stats.data?.ordersByStatus || {};
  const totalOrders = stats.data?.totalOrders;

  const changeStatus = async (order, newStatus) => {
    if (newStatus === order.status) return;
    setSavingId(order._id);
    setMessage({ type: '', text: '' });
    try {
      const updated = await setOrderStatus(order._id, newStatus);
      // map: replace just this order; filter: drop it if it no longer matches the active tab
      setRows((prev) =>
        prev
          .map((o) => (o._id === updated._id ? { ...o, status: updated.status, statusHistory: updated.statusHistory } : o))
          .filter((o) => !status || o.status === status)
      );
      setMessage({ type: 'ok', text: `${order.orderNumber} moved to ${newStatus}.` });
      setRefresh((n) => n + 1); // refresh the tab counts
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not update the order') });
    } finally {
      setSavingId('');
    }
  };

  return (
    <div>
      <h1 className="text-2xl uppercase tracking-luxe sm:text-3xl">Orders</h1>
      <p className="mt-1 text-sm text-ink-soft">
        {pagination ? `${pagination.total} order${pagination.total === 1 ? '' : 's'}${status ? ` (${status})` : ''}` : 'Track and update customer orders'}
      </p>

      {message.text && (
        <p
          className={`mt-5 border px-4 py-3 text-sm ${message.type === 'error' ? 'border-sale/40 bg-red-50 text-sale' : 'border-gold/50 bg-gold-50'}`}
          role={message.type === 'error' ? 'alert' : 'status'}
        >
          {message.text}
        </p>
      )}

      {/* ---- Status tabs ---- */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-1" role="tablist">
        {['', ...ORDER_STATUS_OPTIONS].map((s) => {
          const active = status === s;
          const count = s ? counts[s] ?? 0 : totalOrders;
          return (
            <button
              key={s || 'all'}
              role="tab"
              aria-selected={active}
              onClick={() => update({ status: s })}
              className={`shrink-0 border px-4 py-2 text-xs uppercase tracking-widest transition-colors ${
                active ? 'border-maroon bg-maroon text-ivory' : 'border-ivory-200 bg-white hover:border-maroon'
              }`}
            >
              {s || 'All'}{count !== undefined ? ` (${count})` : ''}
            </button>
          );
        })}
      </div>

      {/* ---- Search ---- */}
      <label className="mt-4 flex items-center gap-3 border border-ivory-200 bg-white px-4 py-3">
        <SearchIcon className="h-5 w-5 text-ink-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by order number, customer name or phone"
          aria-label="Search orders"
          className="w-full bg-transparent text-sm focus:outline-none"
        />
      </label>

      {/* ---- Payment filters ---- */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="flex items-center gap-2 border border-ivory-200 bg-white px-4 py-2.5 text-sm">
          <span className="text-xs uppercase tracking-widest text-ink-muted">Payment</span>
          <select value={paymentStatus} onChange={(e) => update({ paymentStatus: e.target.value })} className="w-full bg-transparent focus:outline-none" aria-label="Filter by payment status">
            <option value="">All payment statuses</option>
            {PAYMENT_STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 border border-ivory-200 bg-white px-4 py-2.5 text-sm">
          <span className="text-xs uppercase tracking-widest text-ink-muted">Gateway</span>
          <select value={gateway} onChange={(e) => update({ gateway: e.target.value })} className="w-full bg-transparent focus:outline-none" aria-label="Filter by payment gateway">
            <option value="">All gateways</option>
            {GATEWAY_OPTIONS.map((g) => <option key={g} value={g}>{PAYMENT_LABELS[g]}</option>)}
          </select>
        </label>
      </div>

      {/* ---- Payments overview (all orders): counts per gateway and payment status ---- */}
      {data?.payments?.length > 0 && (
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {GATEWAY_OPTIONS.map((g) => {
            const rows = data.payments.filter((p) => p.gateway === g);
            const count = (s) => rows.filter((r) => r.paymentStatus === s).reduce((n, r) => n + r.count, 0);
            const amount = rows.filter((r) => r.paymentStatus === 'Paid').reduce((n, r) => n + r.amount, 0);
            return (
              <Card key={g} className="!p-4 text-xs">
                <p className="font-semibold uppercase tracking-widest">{PAYMENT_LABELS[g]}</p>
                <p className="mt-2 text-ink-soft">
                  Paid <strong className="text-ink">{count('Paid')}</strong> &middot; Pending {count('Pending')} &middot; Processing {count('Processing')}
                </p>
                <p className="mt-1 text-ink-soft">
                  Failed {count('Failed')} &middot; Cancelled {count('Cancelled')} &middot; Refunded {count('Refunded')}
                </p>
                <p className="mt-1 text-ink-muted">Paid value: {formatPrice(amount)}</p>
              </Card>
            );
          })}
        </div>
      )}

      {error && <p className="mt-6 text-sale">{error}</p>}

      {/* ---- Table ---- */}
      <Card className="mt-6 overflow-x-auto !p-0">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="border-b border-ivory-200 bg-ivory-100 text-[11px] uppercase tracking-widest text-ink-muted">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-3 py-3">Customer</th>
              <th className="px-3 py-3">Date</th>
              <th className="px-3 py-3">Items</th>
              <th className="px-3 py-3">Total</th>
              <th className="px-3 py-3">Payment</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-4 py-3 text-right">View</th>
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-ivory-200">
                  <td className="px-4 py-3" colSpan={8}><Skeleton className="h-12 w-full" /></td>
                </tr>
              ))}

            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-14 text-center text-ink-soft">
                  No orders found. {(q || status) && 'Try a different search or status.'}
                </td>
              </tr>
            )}

            {/* rows.map: one table row per order */}
            {!loading &&
              rows.map((o) => (
                <tr key={o._id} className="border-b border-ivory-200 last:border-0 hover:bg-ivory-100/60">
                  <td className="px-4 py-3 font-medium">
                    <Link to={`/admin/orders/${o._id}`} className="hover:text-gold">{o.orderNumber}</Link>
                  </td>
                  <td className="px-3 py-3">
                    <p>{o.shippingAddress.fullName}</p>
                    <p className="text-xs text-ink-muted">{o.shippingAddress.phone} &middot; {o.shippingAddress.city}</p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">{formatDate(o.createdAt)}</td>
                  {/* reduce: total number of pieces in the order */}
                  <td className="px-3 py-3">{o.items.reduce((sum, i) => sum + i.quantity, 0)}</td>
                  <td className="whitespace-nowrap px-3 py-3">{formatPrice(o.total)}</td>
                  <td className="px-3 py-3">
                    <PaymentBadge status={o.payment?.status || 'Pending'} method={o.paymentMethod} />
                    <p className="mt-1 text-[11px] text-ink-muted">{PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod}</p>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={o.status} />
                      <select
                        value={o.status}
                        disabled={savingId === o._id || o.status === 'Cancelled'}
                        onChange={(e) => changeStatus(o, e.target.value)}
                        aria-label={`Change status of ${o.orderNumber}`}
                        className="border border-ivory-200 bg-white px-2 py-1.5 text-xs focus:border-maroon focus:outline-none disabled:opacity-50"
                      >
                        {ORDER_STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/admin/orders/${o._id}`} className="text-xs uppercase tracking-widest text-maroon hover:text-gold">Open</Link>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </Card>

      {pagination && (
        <Pagination page={pagination.page} pages={pagination.pages} onPage={(n) => update({ page: n === 1 ? '' : String(n) })} />
      )}
    </div>
  );
}
