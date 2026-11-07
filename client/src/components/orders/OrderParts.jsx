// ---------------------------------------------------------------------------
// OrderParts.jsx
// Small pieces shared by the order pages:
//   StatusBadge   coloured label for an order status
//   StatusTimeline  Pending -> Processing -> Shipped -> Delivered tracker
//   OrderItems    the purchased lines (from the order snapshot)
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';
import Badge from '../ui/Badge.jsx';
import { CheckIcon } from '../ui/Icons.jsx';
import { formatDate, formatPrice } from '../../utils/format.js';

export const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered'];
const TONES = { Pending: 'warning', Processing: 'gold', Shipped: 'maroon', Delivered: 'success', Cancelled: 'danger' };

export const StatusBadge = ({ status }) => <Badge tone={TONES[status] || 'neutral'}>{status}</Badge>;

// Payment labels and badges (payment status is kept separate from the order status)
export const PAYMENT_LABELS = { COD: 'Cash on Delivery', STRIPE: 'Credit / Debit Card (Stripe)', EASYPAISA: 'Easypaisa' };
const PAYMENT_TONES = { Pending: 'warning', Processing: 'gold', Paid: 'success', Failed: 'danger', Cancelled: 'neutral', Refunded: 'maroon' };

// Cash on Delivery is collected on delivery, so its open state reads "Due on delivery"
export const PaymentBadge = ({ status, method = 'COD' }) => {
  if (method === 'COD' && status === 'Pending') return <Badge tone="neutral">Due on delivery</Badge>;
  return <Badge tone={PAYMENT_TONES[status] || 'neutral'}>{status}</Badge>;
};

// `order.statusHistory` holds the date each status was reached
export function StatusTimeline({ order }) {
  const current = STATUSES.indexOf(order.status);
  // find: the history entry for a given status (to show its date)
  const dateFor = (s) => order.statusHistory?.find((h) => h.status === s)?.at;

  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Order progress">
      {STATUSES.map((s, i) => {
        const done = i <= current;
        return (
          <li key={s} className="relative text-center">
            {/* connector line to the previous step */}
            {i > 0 && (
              <span className={`absolute right-1/2 top-4 -z-0 h-0.5 w-full ${i <= current ? 'bg-maroon' : 'bg-ivory-200'}`} />
            )}
            <span
              className={`relative z-10 mx-auto flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                done ? 'border-maroon bg-maroon text-ivory' : 'border-ivory-200 bg-white text-ink-muted'
              }`}
            >
              {done ? <CheckIcon className="h-4 w-4" /> : i + 1}
            </span>
            <p className={`mt-2 text-xs font-medium uppercase tracking-wider ${done ? 'text-ink' : 'text-ink-muted'}`}>{s}</p>
            <p className="mt-0.5 text-[11px] text-ink-muted">{dateFor(s) ? formatDate(dateFor(s)) : ''}</p>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderItems({ items }) {
  return (
    <ul className="divide-y divide-ivory-200">
      {items.map((it, i) => (
        <li key={`${it.slug}-${i}`} className="flex gap-4 py-4">
          <img src={it.image} alt={it.name} className="h-24 w-16 shrink-0 object-cover object-top" />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-widest text-gold-600">{it.fabric}</p>
            <Link to={`/product/${it.slug}`} className="font-serif text-lg hover:text-gold">{it.name}</Link>
            <p className="text-xs text-ink-soft">
              {[it.size && `Size ${it.size}`, it.color, `Qty ${it.quantity}`].filter(Boolean).join(' / ')}
            </p>
          </div>
          <p className="text-sm">{formatPrice(it.price * it.quantity)}</p>
        </li>
      ))}
    </ul>
  );
}
