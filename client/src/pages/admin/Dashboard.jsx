// ---------------------------------------------------------------------------
// Dashboard.jsx  (route: /admin)
// Store overview for admins: total orders, revenue, products and customers,
// a status breakdown and the five most recent orders. Data comes from
// GET /api/admin/stats (which is admin-only on the server).
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';
import { fetchAdminStats } from '../../services/adminService.js';
import useFetch from '../../hooks/useFetch.js';
import { formatDate, formatPrice } from '../../utils/format.js';
import Card from '../../components/ui/Card.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { StatusBadge, STATUSES } from '../../components/orders/OrderParts.jsx';

// One big number tile
const Stat = ({ label, value, note }) => (
  <Card>
    <p className="text-xs uppercase tracking-widest text-ink-muted">{label}</p>
    <p className="mt-2 font-serif text-3xl text-maroon">{value}</p>
    {note && <p className="mt-1 text-xs text-ink-soft">{note}</p>}
  </Card>
);

export default function Dashboard() {
  const { data, loading, error } = useFetch(fetchAdminStats, []);

  return (
    <div>
      <h1 className="text-2xl uppercase tracking-luxe sm:text-3xl">Dashboard</h1>
      <p className="mt-1 text-sm text-ink-soft">A quick look at how the store is doing.</p>

      {error && <p className="mt-6 text-sale">{error}</p>}

      <div className="mt-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : data && (
          <>
            <Stat label="Total orders" value={data.totalOrders} note={`${data.ordersByStatus.Pending || 0} pending`} />
            <Stat label="Revenue" value={formatPrice(data.totalRevenue)} note="All orders" />
            <Stat label="Products" value={data.totalProducts} />
            <Stat label="Customers" value={data.totalUsers} />
          </>
        )}
      </div>

      {data && (
        <div className="mt-8 grid gap-4 lg:grid-cols-[320px_1fr]">
          <Card>
            <h2 className="text-sm uppercase tracking-luxe">Orders by status</h2>
            <ul className="mt-4 space-y-3">
              {/* STATUSES.map: one row per lifecycle status with its count */}
              {STATUSES.map((s) => (
                <li key={s} className="flex items-center justify-between text-sm">
                  <StatusBadge status={s} />
                  <span className="font-medium">{data.ordersByStatus[s] || 0}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="overflow-x-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-sm uppercase tracking-luxe">Recent orders</h2>
              <Link to="/admin/orders" className="text-xs uppercase tracking-widest text-maroon hover:text-gold">View all</Link>
            </div>
            {data.recentOrders.length === 0 ? (
              <p className="mt-4 text-sm text-ink-soft">No orders yet.</p>
            ) : (
              <table className="mt-4 w-full min-w-[520px] text-left text-sm">
                <thead className="text-xs uppercase tracking-widest text-ink-muted">
                  <tr><th className="pb-2">Order</th><th>Customer</th><th>Date</th><th>Status</th><th className="text-right">Total</th></tr>
                </thead>
                <tbody>
                  {data.recentOrders.map((o) => (
                    <tr key={o._id} className="border-t border-ivory-200">
                      <td className="py-3 font-medium"><Link to={`/admin/orders/${o._id}`} className="hover:text-gold">{o.orderNumber}</Link></td>
                      <td>{o.user?.name || o.shippingAddress?.fullName}</td>
                      <td>{formatDate(o.createdAt)}</td>
                      <td><StatusBadge status={o.status} /></td>
                      <td className="text-right">{formatPrice(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>
      )}

      <p className="mt-8 text-xs text-ink-muted">
        Category management arrives on Day 20.{' '}
        <Link to="/" className="underline">Back to store</Link>
      </p>
    </div>
  );
}
