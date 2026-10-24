// ---------------------------------------------------------------------------
// CartLine.jsx
// One row of the cart: thumbnail, name, size/colour, quantity stepper, line
// total and a remove button. Used by both the sidebar and the cart page.
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';
import { formatPrice } from '../../utils/format.js';
import { TrashIcon } from '../ui/Icons.jsx';

export default function CartLine({ line, onQuantity, onRemove, onNavigate }) {
  const max = Math.min(10, line.stock || 10);
  return (
    <li className="flex gap-4 border-b border-ivory-200 py-4">
      <Link to={`/product/${line.slug}`} onClick={onNavigate} className="h-28 w-20 shrink-0 overflow-hidden bg-ivory-100">
        <img src={line.image} alt={line.name} className="h-full w-full object-cover object-top" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="text-[10px] uppercase tracking-widest text-gold-600">{line.fabric}</p>
        <Link to={`/product/${line.slug}`} onClick={onNavigate} className="font-serif text-lg leading-tight hover:text-gold">
          {line.name}
        </Link>
        <p className="mt-0.5 text-xs text-ink-soft">
          {[line.size && `Size ${line.size}`, line.color].filter(Boolean).join(' / ')}
        </p>
        <p className="mt-1 text-sm">{formatPrice(line.price)}</p>

        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-center border border-ivory-200 bg-white text-sm">
            <button onClick={() => onQuantity(line, line.quantity - 1)} disabled={line.quantity <= 1} aria-label="Decrease quantity" className="px-3 py-1.5 disabled:opacity-30">-</button>
            <span className="w-7 text-center" aria-live="polite">{line.quantity}</span>
            <button onClick={() => onQuantity(line, line.quantity + 1)} disabled={line.quantity >= max} aria-label="Increase quantity" className="px-3 py-1.5 disabled:opacity-30">+</button>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">{formatPrice(line.price * line.quantity)}</span>
            <button onClick={() => onRemove(line)} aria-label={`Remove ${line.name}`} className="text-ink-muted hover:text-sale">
              <TrashIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
