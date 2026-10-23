// components/ui/QuantityStepper.jsx
// PURPOSE: the  - 1 +  control used in the cart drawer, cart page and product page.
// DATA FLOW: the parent owns the number (value) and receives changes via onChange.
// This makes it a "controlled component": it never stores the quantity itself.
import { Minus, Plus } from 'lucide-react'

export default function QuantityStepper({ value, onChange, min = 1, max = 10 }) {
  return (
    <div className="inline-flex items-center border border-[#ddd4c4]">
      <button
        type="button"
        aria-label="Decrease quantity"
        className="p-2.5 disabled:opacity-30"
        disabled={value <= min}
        /* Math.max keeps the value from going below "min". */
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <Minus size={14} />
      </button>
      <span className="w-8 text-center text-sm" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        className="p-2.5 disabled:opacity-30"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <Plus size={14} />
      </button>
    </div>
  )
}
