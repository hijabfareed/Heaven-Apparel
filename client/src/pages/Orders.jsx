// ---------------------------------------------------------------------------
// Orders.jsx  (route: /orders, logged-in users only)
// Order history: newest first, each card shows number, date, status, item
// thumbnails and total, and links to the detail page.
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';
import { fetchMyOrders } from '../services/orderService.js';
import useFetch from '../hooks/useFetch.js';
import { formatDate, formatPrice } from '../utils/format.js';
import Container from '../components/ui/Container.jsx';
import Button from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { StatusBadge } from '../components/orders/OrderParts.jsx';

export default function Orders() {
  const { data: orders, loading, error } = useFetch(fetchMyOrders, []);

  return (
    <Container className="max-w-4xl py-10 sm:py-14">
      <h1 className="text-center text-3xl uppercase tracking-luxe">My orders</h1>
      <span className="gold-rule" />

      <div className="mt-10 space-y-4">
        {loading && Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
        {error && <p className="text-center text-sale">{error}</p>}

        {!loading && !error && orders?.length === 0 && (
          <div className="py-16 text-center">
            <p className="font-serif text-xl">No orders yet</p>
            <p className="mt-2 text-sm text-ink-soft">When you place an order it will appear here.</p>
            <div className="mt-6"><Button to="/category/new-arrivals">Start shopping</Button></div>
          </div>
        )}

        {/* orders.map: one card per order */}
        {orders?.map((o) => (
          <Link
            key={o._id}
            to={`/orders/${o._id}`}
            className="block border border-ivory-200 bg-white p-4 transition hover:border-gold sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium">{o.orderNumber}</p>
                <p className="text-xs text-ink-muted">Placed {formatDate(o.createdAt)}</p>
              </div>
              <StatusBadge status={o.status} />
            </div>
            <div className="mt-4 flex items-end justify-between gap-4">
              <div className="flex -space-x-2">
                {o.items.slice(0, 4).map((it, i) => (
                  <img key={i} src={it.image} alt={it.name} className="h-14 w-11 border-2 border-white object-cover object-top" />
                ))}
                {o.items.length > 4 && (
                  <span className="flex h-14 w-11 items-center justify-center border-2 border-white bg-ivory-100 text-xs">
                    +{o.items.length - 4}
                  </span>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs text-ink-muted">{o.items.reduce((s, i) => s + i.quantity, 0)} item(s)</p>
                <p className="font-medium">{formatPrice(o.total)}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </Container>
  );
}
