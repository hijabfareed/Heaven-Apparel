// ---------------------------------------------------------------------------
// PaymentCancelled.jsx  (route: /payment/cancelled/:id, logged-in users only)
// Stripe sends the customer here when they leave the payment page. On arrival
// the page closes that payment session (so it cannot be paid later) and gives
// the stock back. The order can then be paid again with "Retry payment".
// ---------------------------------------------------------------------------
import { useEffect, useRef, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { fetchOrder } from '../services/orderService.js';
import { cancelPayment, retryPayment } from '../services/paymentService.js';
import { errorMessage, formatPrice } from '../utils/format.js';
import { OrderItems } from '../components/orders/OrderParts.jsx';
import Container from '../components/ui/Container.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import { Spinner } from '../components/ui/Skeleton.jsx';

export default function PaymentCancelled() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  // React may run this effect twice in development: both runs share ONE cancel request
  const closing = useRef(null);

  useEffect(() => {
    let stop = false;
    (async () => {
      try {
        let current = await fetchOrder(id);
        if (current.paymentMethod === 'STRIPE' && current.payment.status === 'Pending') {
          if (!closing.current) closing.current = cancelPayment(id);
          current = await closing.current;
        }
        if (!stop) setOrder(current);
      } catch (err) {
        if (!stop) setError(errorMessage(err, 'Order not found'));
      } finally {
        if (!stop) setLoading(false);
      }
    })();
    return () => {
      stop = true;
    };
  }, [id]);

  const retry = async () => {
    setRetrying(true);
    setError('');
    try {
      const { paymentUrl } = await retryPayment(id);
      if (paymentUrl) window.location.assign(paymentUrl);
      else setRetrying(false);
    } catch (err) {
      setError(errorMessage(err, 'Could not start the payment again'));
      setRetrying(false);
    }
  };

  if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><Spinner className="h-8 w-8" /></div>;
  if (!order) {
    return (
      <Container className="py-24 text-center">
        <p className="text-sale">{error || 'Order not found'}</p>
        <div className="mt-6"><Button to="/orders">My orders</Button></div>
      </Container>
    );
  }
  if (order.payment.status === 'Paid') return <Navigate to={`/payment/success/${id}`} replace />;

  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <div className="text-center">
        <h1 className="text-3xl uppercase tracking-luxe">Payment cancelled</h1>
        <p className="mt-2 text-sm text-ink-soft">
          You left the payment page, so no payment was made. Order {order.orderNumber} is saved; you can pay for it again.
        </p>
      </div>

      <Card className="mt-8">
        <OrderItems items={order.items} />
        <dl className="mt-2 space-y-2 border-t border-ivory-200 pt-4 text-sm">
          <div className="flex justify-between text-base font-medium"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
      </Card>

      {error && <p className="mt-4 text-center text-sm text-sale" role="alert">{error}</p>}

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button onClick={retry} loading={retrying} disabled={order.status === 'Cancelled'}>Retry payment</Button>
        <Button to="/cart" variant="outline">Back to cart</Button>
      </div>
    </Container>
  );
}
