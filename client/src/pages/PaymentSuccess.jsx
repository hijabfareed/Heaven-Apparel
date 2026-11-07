// ---------------------------------------------------------------------------
// PaymentSuccess.jsx  (route: /payment/success/:id, logged-in users only)
// Stripe sends the customer here after paying. The page asks the server to
// confirm the payment with Stripe, and shows "successful" ONLY when the server
// reports the order as Paid. While Stripe is still confirming, it keeps checking.
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { fetchOrder } from '../services/orderService.js';
import { verifyStripePayment } from '../services/paymentService.js';
import { useCart } from '../context/CartContext.jsx';
import { errorMessage, formatPrice } from '../utils/format.js';
import { PAYMENT_LABELS, OrderItems } from '../components/orders/OrderParts.jsx';
import Container from '../components/ui/Container.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import { Spinner } from '../components/ui/Skeleton.jsx';
import { CheckIcon } from '../components/ui/Icons.jsx';

const CHECKS = 8; // how many times to re-check while the bank confirms
const CHECK_DELAY_MS = 2500;
const FINAL = ['Paid', 'Failed', 'Cancelled', 'Refunded'];

export default function PaymentSuccess() {
  const { id } = useParams();
  const { resetLocal } = useCart();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(true);
  const [round, setRound] = useState(0); // changes when the customer presses "Check again"

  useEffect(() => {
    let stop = false;
    const wait = () => new Promise((resolve) => setTimeout(resolve, CHECK_DELAY_MS));

    (async () => {
      setChecking(true);
      setError('');
      try {
        let current = await fetchOrder(id);
        if (current.paymentMethod === 'STRIPE' && !FINAL.includes(current.payment.status)) {
          for (let i = 0; i < CHECKS && !stop; i += 1) {
            // eslint-disable-next-line no-await-in-loop
            current = await verifyStripePayment(id); // the server asks Stripe
            if (FINAL.includes(current.payment.status)) break;
            // eslint-disable-next-line no-await-in-loop
            await wait();
          }
        }
        if (!stop) setOrder(current);
      } catch (err) {
        if (!stop) setError(errorMessage(err, 'We could not check your payment.'));
      } finally {
        if (!stop) setChecking(false);
      }
    })();
    return () => {
      stop = true;
    };
  }, [id, round]);

  // The server emptied the cart when the payment was confirmed; clear the copy in this tab too
  const paid = order?.payment?.status === 'Paid';
  useEffect(() => {
    if (paid) resetLocal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paid]);

  if (checking && !order) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <Spinner className="h-8 w-8" />
        <p className="text-sm text-ink-soft">Confirming your payment with Stripe. Please do not close this page.</p>
      </div>
    );
  }
  if (error) {
    return (
      <Container className="py-24 text-center">
        <p className="text-sale">{error}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={() => setRound((r) => r + 1)}>Try again</Button>
          <Button to="/orders" variant="outline">My orders</Button>
        </div>
      </Container>
    );
  }
  if (!order) return null;

  // Payment did not go through: show the failed page instead
  if (order.payment.status === 'Failed') return <Navigate to={`/payment/failed/${id}`} replace />;
  if (order.payment.status === 'Cancelled') return <Navigate to={`/payment/cancelled/${id}`} replace />;

  // Not confirmed yet (bank still processing or webhook pending): never show success here
  if (!paid) {
    return (
      <Container className="max-w-2xl py-16 text-center">
        <h1 className="text-2xl uppercase tracking-luxe">Payment is being confirmed</h1>
        <p className="mt-3 text-sm text-ink-soft">
          Your order {order.orderNumber} is saved. We will confirm it as soon as the payment is complete. Your order status is in My orders.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={() => setRound((r) => r + 1)} loading={checking}>Check again</Button>
          <Button to="/orders" variant="outline">My orders</Button>
        </div>
      </Container>
    );
  }

  const a = order.shippingAddress;
  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-maroon text-ivory">
          <CheckIcon className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-3xl uppercase tracking-luxe">Payment successful</h1>
        <p className="mt-2 text-sm text-ink-soft">Thank you. Your order is confirmed and we are preparing it.</p>
      </div>

      <Card className="mt-8 text-sm">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div><dt className="text-xs uppercase tracking-widest text-ink-muted">Order ID</dt><dd className="mt-1 font-medium">{order.orderNumber}</dd></div>
          <div><dt className="text-xs uppercase tracking-widest text-ink-muted">Transaction reference</dt><dd className="mt-1 break-all">{order.payment.transactionId || '-'}</dd></div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-ink-muted">Amount paid</dt>
            <dd className="mt-1 font-medium">
              {formatPrice(order.total)}
              {order.payment.chargedCurrency && order.payment.chargedCurrency !== 'pkr' && (
                <span className="block text-xs font-normal text-ink-soft">
                  Charged {(order.payment.chargedAmount / 100).toFixed(2)} {order.payment.chargedCurrency.toUpperCase()} by card
                </span>
              )}
            </dd>
          </div>
          <div><dt className="text-xs uppercase tracking-widest text-ink-muted">Payment method</dt><dd className="mt-1">{PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}</dd></div>
        </dl>
      </Card>

      <Card className="mt-4">
        <h2 className="text-sm uppercase tracking-luxe">Order summary</h2>
        <div className="mt-3"><OrderItems items={order.items} /></div>
        <dl className="mt-2 space-y-2 border-t border-ivory-200 pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{order.shippingFee === 0 ? 'Free' : formatPrice(order.shippingFee)}</dd></div>
          {order.taxAmount > 0 && <div className="flex justify-between"><dt>Tax</dt><dd>{formatPrice(order.taxAmount)}</dd></div>}
          <div className="flex justify-between text-base font-medium"><dt>Total paid</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
      </Card>

      <Card className="mt-4 text-sm">
        <p className="text-xs font-semibold uppercase tracking-widest">Delivering to</p>
        <p className="mt-2">{a.fullName}</p>
        <p className="text-ink-soft">{a.address}, {a.city} {a.postalCode}</p>
      </Card>

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button to={`/orders/${order._id}`}>Track order</Button>
        <Button to="/" variant="outline">Continue shopping</Button>
      </div>
    </Container>
  );
}
