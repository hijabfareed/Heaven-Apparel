// ---------------------------------------------------------------------------
// OrderDetail.jsx  (route: /orders/:id, logged-in users only)
// One order with its status tracking timeline, items, address and totals.
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchOrder } from '../services/orderService.js';
import { retryPayment } from '../services/paymentService.js';
import useFetch from '../hooks/useFetch.js';
import { errorMessage, formatDate, formatPrice } from '../utils/format.js';
import Container from '../components/ui/Container.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import { Spinner } from '../components/ui/Skeleton.jsx';
import { StatusBadge, StatusTimeline, OrderItems, PaymentBadge, PAYMENT_LABELS } from '../components/orders/OrderParts.jsx';

export default function OrderDetail() {
  const { id } = useParams();
  const { data: order, loading, error } = useFetch(() => fetchOrder(id), [id]);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');

  // Card orders that are not paid yet can be paid from here (a fresh secure Stripe page)
  const canPayNow = order && order.paymentMethod === 'STRIPE' && order.status !== 'Cancelled'
    && ['Pending', 'Failed', 'Cancelled'].includes(order.payment?.status);
  const payNow = async () => {
    setPaying(true);
    setPayError('');
    try {
      const { paymentUrl } = await retryPayment(id);
      if (paymentUrl) window.location.assign(paymentUrl);
      else setPaying(false);
    } catch (err) {
      setPayError(errorMessage(err, 'Could not start the payment'));
      setPaying(false);
    }
  };

  if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><Spinner className="h-8 w-8" /></div>;
  if (error || !order) {
    return (
      <Container className="py-24 text-center">
        <p className="text-sale">{error || 'Order not found'}</p>
        <div className="mt-6"><Button to="/orders">Back to my orders</Button></div>
      </Container>
    );
  }
  const a = order.shippingAddress;

  return (
    <Container className="max-w-4xl py-10 sm:py-14">
      <Link to="/orders" className="text-xs uppercase tracking-widest text-ink-muted hover:text-gold">&larr; My orders</Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl">{order.orderNumber}</h1>
          <p className="text-sm text-ink-soft">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <Card className="mt-6">
        <h2 className="mb-6 text-sm uppercase tracking-luxe">Order status</h2>
        <StatusTimeline order={order} />
      </Card>

      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_300px]">
        <Card>
          <h2 className="text-sm uppercase tracking-luxe">Items</h2>
          <OrderItems items={order.items} />
        </Card>

        <div className="space-y-4">
          <Card className="text-sm">
            <h2 className="text-sm uppercase tracking-luxe">Delivery address</h2>
            <p className="mt-3">{a.fullName}</p>
            <p className="text-ink-soft">{a.address}</p>
            <p className="text-ink-soft">{a.city} {a.postalCode}</p>
            <p className="text-ink-soft">{a.phone}</p>
          </Card>
          <Card className="text-sm">
            <h2 className="text-sm uppercase tracking-luxe">Payment</h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-ink-soft">{PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}</span>
              <PaymentBadge status={order.payment?.status || 'Pending'} method={order.paymentMethod} />
            </div>
            {order.payment?.transactionId && (
              <p className="mt-2 break-all text-xs text-ink-muted">Reference: {order.payment.transactionId}</p>
            )}
            {canPayNow && (
              <div className="mt-4">
                <Button fullWidth onClick={payNow} loading={paying}>Pay now</Button>
                {payError && <p className="mt-2 text-xs text-sale" role="alert">{payError}</p>}
              </div>
            )}
            <dl className="mt-3 space-y-1.5 border-t border-ivory-200 pt-3">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Delivery</dt><dd>{order.shippingFee === 0 ? 'Free' : formatPrice(order.shippingFee)}</dd></div>
              <div className="flex justify-between font-medium"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
            </dl>
          </Card>
        </div>
      </div>
    </Container>
  );
}
