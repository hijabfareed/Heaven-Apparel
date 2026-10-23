// QuantityStepper: the  - 1 +  control used in the cart drawer and product page.
// It is a "controlled component": it owns NO state. The parent passes the
// current value and an onChange function, so the parent stays in charge.

export default function QuantityStepper({ value, onChange, label = 'Quantity' }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} aria-label="Decrease quantity">
        &minus;
      </button>
      <span aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} aria-label="Increase quantity">
        +
      </button>
    </div>
  )
}
