// ---------------------------------------------------------------------------
// OrderConfirmation.jsx  (route: /order-confirmation/:id)
// "Thank you" page shown after checkout: order number, items, delivery
// address and totals, with links to track the order or keep shopping.
// ---------------------------------------------------------------------------
import { Link, useParams } from 'react-router-dom';
import { fetchOrder } from '../services/orderService.js';
import useFetch from '../hooks/useFetch.js';
import { formatPrice } from '../utils/format.js';
import Container from '../components/ui/Container.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import { Spinner } from '../components/ui/Skeleton.jsx';
import { CheckIcon } from '../components/ui/Icons.jsx';
import { OrderItems } from '../components/orders/OrderParts.jsx';

export default function OrderConfirmation() {
  const { id } = useParams();
  const { data: order, loading, error } = useFetch(() => fetchOrder(id), [id]);

  if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><Spinner className="h-8 w-8" /></div>;
  if (error || !order) {
    return (
      <Container className="py-24 text-center">
        <p className="text-sale">{error || 'Order not found'}</p>
        <div className="mt-6"><Button to="/orders">My orders</Button></div>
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
        <h1 className="mt-5 text-3xl uppercase tracking-luxe">Thank you</h1>
        <p className="mt-2 text-sm text-ink-soft">Your order has been placed. We will call you to confirm it shortly.</p>
        <p className="mt-4 text-sm">Order number <strong className="font-semibold">{order.orderNumber}</strong></p>
      </div>

      <Card className="mt-8">
        <OrderItems items={order.items} />
        <dl className="mt-2 space-y-2 border-t border-ivory-200 pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{order.shippingFee === 0 ? 'Free' : formatPrice(order.shippingFee)}</dd></div>
          <div className="flex justify-between text-base font-medium"><dt>Total (Cash on Delivery)</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
      </Card>

      <Card className="mt-4 text-sm">
        <p className="text-xs font-semibold uppercase tracking-widest">Delivering to</p>
        <p className="mt-2">{a.fullName}</p>
        <p className="text-ink-soft">{a.address}, {a.city} {a.postalCode}</p>
        <p className="text-ink-soft">{a.phone}</p>
      </Card>

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button to={`/orders/${order._id}`}>Track order</Button>
        <Button to="/" variant="outline">Continue shopping</Button>
      </div>
      <p className="mt-6 text-center text-xs text-ink-muted">
        Questions? <Link to="/info/contact" className="underline">Contact us</Link>
      </p>
    </Container>
  );
}
