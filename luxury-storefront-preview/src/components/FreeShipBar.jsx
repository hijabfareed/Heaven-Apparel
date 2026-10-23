// FreeShipBar: tells the customer how close they are to free delivery.
// It nudges people to add one more item, and the logic is only a percentage.

import { useStore } from '../context/StoreContext'
import { shipping } from '../data/site'
import { rs } from '../utils/format'

export default function FreeShipBar() {
  const { subtotal } = useStore()
  const remaining = Math.max(shipping.freeOver - subtotal, 0)
  // Math.min caps the bar at 100% even if the cart is far above the threshold
  const percent = Math.min((subtotal / shipping.freeOver) * 100, 100)

  return (
    <div className="shipbar">
      <p>
        {remaining === 0
          ? 'Your order ships free.'
          : `Add ${rs(remaining)} more for free delivery.`}
      </p>
      <div className="shipbar-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)} aria-label="Progress to free delivery">
        <div className="shipbar-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
