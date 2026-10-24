// ---------------------------------------------------------------------------
// AdminOrderDetail.jsx  (route: /admin/orders/:id)
// Everything about one order: a status control (click a step to move the order),
// the tracking timeline the customer also sees, the purchased items with totals,
// the customer's contact details and delivery address, and payment info.
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchAdminOrder, setOrderStatus } from '../../services/adminOrderService.js';
import useFetch from '../../hooks/useFetch.js';
import { formatPrice, errorMessage } from '../../utils/format.js';
import Card from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import { Spinner } from '../../components/ui/Skeleton.jsx';
import { WhatsAppIcon, PhoneIcon } from '../../components/ui/Icons.jsx';
import { StatusBadge, StatusTimeline, OrderItems, STATUSES } from '../../components/orders/OrderParts.jsx';

// 03001234567 or +923001234567 -> 923001234567 (what wa.me expects)
const toWhatsAppNumber = (phone) => phone.replace(/[^\d]/g, '').replace(/^0/, '92').replace(/^0092/, '92');

const dateTime = (d) =>
  new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function AdminOrderDetail() {
  const { id } = useParams();
  const { data, loading, error } = useFetch(() => fetchAdminOrder(id), [id]);

  // useState: the order being shown (updated after each status change), saving flag and message
  const [order, setOrder] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // useEffect: copy the loaded order into local state
  useEffect(() => {
    if (data) setOrder(data);
  }, [data]);

  const changeStatus = async (status) => {
    if (status === order.status || saving) return;
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const updated = await setOrderStatus(order._id, status);
      setOrder(updated);
      setMessage({ type: 'ok', text: `Order moved to ${status}.` });
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not update the order') });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex min-h-[40vh] items-center justify-center"><Spinner className="h-8 w-8" /></div>;
  if (error || !order) {
    return (
      <div>
        <p className="text-sale">{error || 'Order not found'}</p>
        <div className="mt-4"><Button to="/admin/orders" variant="outline">Back to orders</Button></div>
      </div>
    );
  }

  const a = order.shippingAddress;
  const waNumber = toWhatsAppNumber(a.phone);
  const nextStatus = STATUSES[STATUSES.indexOf(order.status) + 1];
  const waText = `Hello ${a.fullName}, this is Heaven Apparel about your order ${order.orderNumber}.`;

  return (
    <div>
      <Link to="/admin/orders" className="text-xs uppercase tracking-widest text-ink-muted hover:text-gold">&larr; Orders</Link>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl">{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-ink-soft">Placed {dateTime(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {message.text && (
        <p
          className={`mt-5 border px-4 py-3 text-sm ${message.type === 'error' ? 'border-sale/40 bg-red-50 text-sale' : 'border-gold/50 bg-gold-50'}`}
          role={message.type === 'error' ? 'alert' : 'status'}
        >
          {message.text}
        </p>
      )}

      {/* ---- Status control + timeline ---- */}
      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm uppercase tracking-luxe">Order status</h2>
          {nextStatus && (
            <Button size="sm" onClick={() => changeStatus(nextStatus)} loading={saving}>
              Mark as {nextStatus}
            </Button>
          )}
        </div>

        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Set order status">
          {/* STATUSES.map: one button per step; the current one is highlighted */}
          {STATUSES.map((s) => {
            const active = order.status === s;
            return (
              <button
                key={s}
                onClick={() => changeStatus(s)}
                disabled={saving}
                aria-pressed={active}
                className={`border px-4 py-2 text-xs uppercase tracking-widest transition-colors disabled:opacity-60 ${
                  active ? 'border-maroon bg-maroon text-ivory' : 'border-ivory-200 bg-white hover:border-maroon'
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-ink-muted">
          The customer sees every change on their order tracking page. Moving an order back clears the later steps.
        </p>

        <div className="mt-8"><StatusTimeline order={order} /></div>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_340px]">
        {/* ---- Items + totals ---- */}
        <Card>
          <h2 className="text-sm uppercase tracking-luxe">Items</h2>
          <OrderItems items={order.items} />
          <dl className="mt-2 space-y-2 border-t border-ivory-200 pt-4 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd>{order.shippingFee === 0 ? 'Free' : formatPrice(order.shippingFee)}</dd></div>
            <div className="flex justify-between text-base font-medium"><dt>Total (Cash on Delivery)</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
        </Card>

        <div className="space-y-4">
          {/* ---- Customer ---- */}
          <Card className="text-sm">
            <h2 className="text-sm uppercase tracking-luxe">Customer</h2>
            <p className="mt-3 font-medium">{a.fullName}</p>
            {order.user && <p className="text-xs text-ink-muted">Account: {order.user.name} ({order.user.email})</p>}
            {a.email && <p className="mt-1 break-all text-ink-soft">{a.email}</p>}
            <p className="mt-1 text-ink-soft">{a.phone}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={`tel:${a.phone}`}
                className="inline-flex items-center gap-2 border border-ivory-200 px-3 py-2 text-[11px] uppercase tracking-widest hover:border-maroon"
              >
                <PhoneIcon className="h-4 w-4" /> Call
              </a>
              <a
                href={`https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-[#1F8A4C] px-3 py-2 text-[11px] uppercase tracking-widest text-[#1F8A4C] hover:bg-[#1F8A4C] hover:text-white"
              >
                <WhatsAppIcon className="h-4 w-4" /> WhatsApp
              </a>
            </div>
          </Card>

          {/* ---- Delivery address ---- */}
          <Card className="text-sm">
            <h2 className="text-sm uppercase tracking-luxe">Delivery address</h2>
            <p className="mt-3">{a.address}</p>
            <p className="text-ink-soft">{a.city} {a.postalCode}</p>
            {order.notes && (
              <p className="mt-3 border-t border-ivory-200 pt-3 text-ink-soft">
                <span className="text-xs uppercase tracking-widest text-ink-muted">Customer note</span><br />
                {order.notes}
              </p>
            )}
          </Card>

          {/* ---- Payment ---- */}
          <Card className="text-sm">
            <h2 className="text-sm uppercase tracking-luxe">Payment</h2>
            <p className="mt-3 text-ink-soft">Cash on Delivery</p>
            <p className="mt-1 font-medium">Collect {formatPrice(order.total)} on delivery</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
