// ---------------------------------------------------------------------------
// AdminOrderDetail.jsx  (route: /admin/orders/:id)
// Everything about one order: a status control (click a step to move the order),
// the tracking timeline the customer also sees, the purchased items with totals,
// the customer's contact details and delivery address, and payment info.
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchAdminOrder, setOrderStatus, refundOrder } from '../../services/adminOrderService.js';
import useFetch from '../../hooks/useFetch.js';
import { formatPrice, errorMessage } from '../../utils/format.js';
import Card from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import { Spinner } from '../../components/ui/Skeleton.jsx';
import { WhatsAppIcon, PhoneIcon } from '../../components/ui/Icons.jsx';
import { StatusBadge, StatusTimeline, OrderItems, STATUSES, PaymentBadge, PAYMENT_LABELS } from '../../components/orders/OrderParts.jsx';

// 03001234567 or +923001234567 -> 923001234567 (what wa.me expects)
const toWhatsAppNumber = (phone) => phone.replace(/[^\d]/g, '').replace(/^0/, '92').replace(/^0092/, '92');

const dateTime = (d) =>
  new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

// One label/value line in the payment details
const Row = ({ label, value }) => (
  <div className="flex justify-between gap-3">
    <dt className="shrink-0 text-ink-muted">{label}</dt>
    <dd className="break-all text-right">{value}</dd>
  </div>
);

export default function AdminOrderDetail() {
  const { id } = useParams();
  const { data, loading, error } = useFetch(() => fetchAdminOrder(id), [id]);

  // useState: the order being shown (updated after each status change), saving flag and message
  const [order, setOrder] = useState(null);
  const [saving, setSaving] = useState(false);
  const [refunding, setRefunding] = useState(false);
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

  // Cancelling returns the stock and closes an unpaid payment. Paid orders must be refunded first (the server refuses).
  const cancelOrder = () => {
    if (!window.confirm('Cancel this order? Its reserved stock goes back to the shop.')) return;
    changeStatus('Cancelled');
  };

  // Refund a paid card payment in full through Stripe. The server marks it Refunded only after Stripe accepts it.
  const refund = async () => {
    if (!window.confirm(`Refund ${formatPrice(order.total)} to the customer's card through Stripe? This cannot be undone.`)) return;
    setRefunding(true);
    setMessage({ type: '', text: '' });
    try {
      setOrder(await refundOrder(order._id));
      setMessage({ type: 'ok', text: 'Refund issued through Stripe.' });
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not refund the payment') });
    } finally {
      setRefunding(false);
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
          <div className="flex flex-wrap gap-2">
            {nextStatus && order.status !== 'Cancelled' && (
              <Button size="sm" onClick={() => changeStatus(nextStatus)} loading={saving}>
                Mark as {nextStatus}
              </Button>
            )}
            {order.status !== 'Cancelled' && (
              <Button size="sm" variant="outline" onClick={cancelOrder} disabled={saving}>Cancel order</Button>
            )}
          </div>
        </div>
        {order.status === 'Cancelled' && <p className="mt-3 text-sm text-sale">This order is cancelled and cannot be reopened.</p>}

        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Set order status">
          {/* STATUSES.map: one button per step; the current one is highlighted */}
          {STATUSES.map((s) => {
            const active = order.status === s;
            return (
              <button
                key={s}
                onClick={() => changeStatus(s)}
                disabled={saving || order.status === 'Cancelled'}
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
            <div className="flex justify-between text-base font-medium"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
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
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-ink-soft">{PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}</span>
              <PaymentBadge status={order.payment?.status || 'Pending'} method={order.paymentMethod} />
            </div>
            <dl className="mt-4 space-y-2 text-xs">
              <Row label="Order total (PKR)" value={formatPrice(order.total)} />
              {order.payment?.chargedAmount > 0 && (
                <Row label="Charged" value={`${(order.payment.chargedAmount / 100).toFixed(2)} ${(order.payment.chargedCurrency || '').toUpperCase()}`} />
              )}
              {order.payment?.transactionId && <Row label="Transaction ref" value={order.payment.transactionId} />}
              {order.payment?.stripeSessionId && <Row label="Checkout session" value={order.payment.stripeSessionId} />}
              {order.payment?.paidAt && <Row label="Paid at" value={dateTime(order.payment.paidAt)} />}
              {order.payment?.refundedAt && <Row label="Refunded at" value={dateTime(order.payment.refundedAt)} />}
              {order.payment?.refundId && <Row label="Refund ref" value={order.payment.refundId} />}
              {order.payment?.failureReason && <Row label="Note" value={order.payment.failureReason} />}
            </dl>
            {order.paymentMethod === 'COD' && <p className="mt-4 font-medium">Collect {formatPrice(order.total)} on delivery</p>}
            {order.paymentMethod === 'STRIPE' && order.payment?.status === 'Paid' && (
              <Button variant="outline" fullWidth className="mt-4" onClick={refund} loading={refunding}>Refund through Stripe</Button>
            )}
            <p className="mt-4 text-[11px] text-ink-muted">
              The payment status comes from the payment gateway's verified result and cannot be set by hand.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
