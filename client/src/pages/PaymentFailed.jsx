// ---------------------------------------------------------------------------
// PaymentFailed.jsx  (route: /payment/failed/:id, logged-in users only)
// Shown when the card payment did not go through. The order is kept, and the
// customer can retry the payment for the same order.
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { fetchOrder } from '../services/orderService.js';
import { retryPayment } from '../services/paymentService.js';
import { errorMessage, formatPrice } from '../utils/format.js';
import { OrderItems } from '../components/orders/OrderParts.jsx';
import Container from '../components/ui/Container.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import { Spinner } from '../components/ui/Skeleton.jsx';

export default function PaymentFailed() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    let stop = false;
    fetchOrder(id)
      .then((o) => !stop && setOrder(o))
      .catch((err) => !stop && setError(errorMessage(err, 'Order not found')))
      .finally(() => !stop && setLoading(false));
    return () => {
      stop = true;
    };
  }, [id]);

  const retry = async () => {
    setRetrying(true);
    setError('');
    try {
      const { paymentUrl } = await retryPayment(id);
      if (paymentUrl) window.location.assign(paymentUrl); // back to Stripe's secure page
      else setRetrying(false);
    } catch (err) {
      setError(errorMessage(err, 'Could not start the payment again'));
      setRetrying(false);
    }
  };

  if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><Spinner className="h-8 w-8" /></div>;
  if (error && !order) {
    return (
      <Container className="py-24 text-center">
        <p className="text-sale">{error}</p>
        <div className="mt-6"><Button to="/orders">My orders</Button></div>
      </Container>
    );
  }
  if (order.payment.status === 'Paid') return <Navigate to={`/payment/success/${id}`} replace />;

  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sale text-white">!</span>
        <h1 className="mt-5 text-3xl uppercase tracking-luxe">Payment unsuccessful</h1>
        <p className="mt-2 text-sm text-ink-soft">
          The card payment was not completed. Your order {order.orderNumber} is still saved, and you can try the payment again.
        </p>
      </div>

      <Card className="mt-8">
        <OrderItems items={order.items} />
        <dl className="mt-2 space-y-2 border-t border-ivory-200 pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{order.shippingFee === 0 ? 'Free' : formatPrice(order.shippingFee)}</dd></div>
          <div className="flex justify-between text-base font-medium"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
      </Card>

      {error && <p className="mt-4 text-center text-sm text-sale" role="alert">{error}</p>}

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button onClick={retry} loading={retrying}>Retry payment</Button>
        <Button to="/cart" variant="outline">Back to cart</Button>
        <Button to="/orders" variant="outline">My orders</Button>
      </div>
    </Container>
  );
}
