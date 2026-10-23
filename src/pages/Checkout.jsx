// Checkout page: delivery details + order summary + cash on delivery.
//
// FORM PATTERN ("controlled inputs"): every field's value is stored in React
// state. Typing calls onChange -> state updates -> the input shows the new value.
// This lets us validate and reset the form from code.
//
// There is no backend yet. handleSubmit is where you would POST the order
// to your API. For now it shows a confirmation and clears the bag.

import { useState } from 'react'
import { Link } from 'react-router-dom'
import ProductImage from '../components/ProductImage'
import { useStore } from '../context/StoreContext'
import { shipping, site } from '../data/site'
import { rs } from '../utils/format'

const emptyForm = { name: '', phone: '', city: '', address: '', note: '' }

export default function Checkout() {
  const { lines, subtotal, deliveryFee, total, clearCart } = useStore()
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [order, setOrder] = useState(null) // set after a successful submit

  // One handler for all inputs: the input's `name` attribute tells us which key to update
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validate = () => {
    const e = {}
    if (form.name.trim().length < 3) e.name = 'Enter your full name.'
    // Accepts 03001234567, +923001234567 and 0300-1234567
    const phone = form.phone.replace(/[\s-]/g, '')
    if (!/^(\+92|0)3\d{9}$/.test(phone)) e.phone = 'Enter a mobile number like 0300 1234567.'
    if (form.city.trim().length < 2) e.city = 'Enter your city.'
    if (form.address.trim().length < 10) e.address = 'Enter your full address, including house or street.'
    return e
  }

  const handleSubmit = (ev) => {
    ev.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return // stop: show the errors
    setOrder({ number: `HA-${Date.now().toString().slice(-6)}`, name: form.name, total })
    clearCart()
  }

  // ---- Success view ----
  if (order) {
    return (
      <div className="container narrow checkout-done">
        <h1>Order placed</h1>
        <p>
          Thank you, {order.name}. Your order <strong>{order.number}</strong> is confirmed. Please keep {rs(order.total)} ready to pay on delivery.
        </p>
        <p className="muted">This is a demo store, so no real order was created.</p>
        <Link to="/shop" className="btn">
          Keep shopping
        </Link>
      </div>
    )
  }

  // ---- Empty bag view ----
  if (lines.length === 0) {
    return (
      <div className="container narrow checkout-done">
        <h1>Your bag is empty</h1>
        <p>Add something to your bag first, then come back to check out.</p>
        <Link to="/shop?sort=new" className="btn">
          Shop new arrivals
        </Link>
      </div>
    )
  }

  // Small helper so each field shows its error the same way
  const field = (name, label, props = {}) => (
    <div className={`field ${errors[name] ? 'has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} value={form[name]} onChange={handleChange} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${name}-err` : undefined} {...props} />
      {errors[name] && (
        <p id={`${name}-err`} className="error">
          {errors[name]}
        </p>
      )}
    </div>
  )

  return (
    <div className="container checkout">
      <h1>Checkout</h1>
      <div className="checkout-grid">
        <form onSubmit={handleSubmit} noValidate>
          <h2 className="h-small">Delivery details</h2>
          {field('name', 'Full name', { autoComplete: 'name' })}
          {field('phone', 'Mobile number', { type: 'tel', autoComplete: 'tel', placeholder: '0300 1234567' })}
          {field('city', 'City', { autoComplete: 'address-level2' })}
          {field('address', 'Full address', { autoComplete: 'street-address' })}
          <div className="field">
            <label htmlFor="note">Note for the courier (optional)</label>
            <textarea id="note" name="note" rows="3" value={form.note} onChange={handleChange} />
          </div>

          <h2 className="h-small">Payment</h2>
          <p className="pay-box">Cash on delivery. You pay the courier when the parcel arrives.</p>

          <button type="submit" className="btn btn-lg btn-block">
            Place order, {rs(total)}
          </button>
        </form>

        <aside className="summary" aria-label="Order summary">
          <h2 className="h-small">Your order</h2>
          <ul>
            {lines.map(({ key, product, qty, size }) => (
              <li key={key}>
                <span className="summary-thumb">
                  <ProductImage product={product} />
                </span>
                <span>
                  {product.name}
                  <br />
                  <span className="muted small">
                    {product.colorName}
                    {size && `, size ${size}`}, quantity {qty}
                  </span>
                </span>
                <strong>{rs(product.salePrice * qty)}</strong>
              </li>
            ))}
          </ul>
          <p className="summary-row">
            <span>Subtotal</span>
            <span>{rs(subtotal)}</span>
          </p>
          <p className="summary-row">
            <span>Delivery</span>
            <span>{deliveryFee === 0 ? 'Free' : rs(deliveryFee)}</span>
          </p>
          <p className="summary-row summary-total">
            <span>Total</span>
            <span>{rs(total)}</span>
          </p>
          {deliveryFee > 0 && <p className="muted small">Add {rs(shipping.freeOver - subtotal)} more and delivery is free.</p>}
          <p className="muted small">
            Questions? WhatsApp {site.whatsappDisplay}.
          </p>
        </aside>
      </div>
    </div>
  )
}
