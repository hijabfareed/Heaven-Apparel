// ---------------------------------------------------------------------------
// Checkout.jsx  (route: /checkout, logged-in users only)
// Shipping form with validation (Pakistani mobile number, city, address),
// order summary and "Place order" (Cash on Delivery). On success the cart is
// emptied and the customer lands on the confirmation page.
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { placeOrder } from '../services/orderService.js';
import { fetchPaymentMethods } from '../services/paymentService.js';
import { cities } from '../data/site.js';
import { PK_PHONE_REGEX } from '../data/constants.js';
import { formatPrice, errorMessage } from '../utils/format.js';
import Container from '../components/ui/Container.jsx';
import Input from '../components/ui/Input.jsx';
import PhoneInput from '../components/ui/PhoneInput.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import { Spinner } from '../components/ui/Skeleton.jsx';

export default function Checkout() {
  const { shopper: user } = useAuth();
  const { items, subtotal, shipping, total, resetLocal, ready } = useCart();
  const navigate = useNavigate();
  const { show } = useToast();

  // useState: form fields, validation errors, server error and submit flag
  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: '',
    email: user?.email || '',
    city: '',
    address: '',
    postalCode: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // Step 3: payment method. Methods come from the server, so only switched-on gateways can be chosen.
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [methods, setMethods] = useState([]);

  useEffect(() => {
    let stop = false;
    fetchPaymentMethods()
      .then((list) => !stop && setMethods(list))
      .catch(() => !stop && setMethods([{ id: 'COD', label: 'Cash on Delivery', enabled: true }]));
    return () => {
      stop = true;
    };
  }, []);

  // Wait for the server cart to load before deciding the cart is empty
  if (!ready) return <div className="flex min-h-[40vh] items-center justify-center"><Spinner className="h-8 w-8" /></div>;
  // Nothing to buy? Go back to the cart page.
  if (items.length === 0 && !submitting) return <Navigate to="/cart" replace />;

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validate = () => {
    const next = {};
    if (form.fullName.trim().length < 2) next.fullName = 'Enter your full name';
    // Remove spaces and dashes before testing: "0300 123-4567" is accepted
    // form.phone holds the digits after +92, e.g. 3001234567
    if (!PK_PHONE_REGEX.test(`+92${form.phone}`)) {
      next.phone = 'Enter a valid mobile number, e.g. 300 1234567';
    }
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email';
    if (!form.city) next.city = 'Select your city';
    if (form.address.trim().length < 8) next.address = 'Enter your complete delivery address';
    return next;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    setServerError('');
    try {
      // The amount is calculated on the server; only the address and the chosen method are sent
      const { order, paymentUrl } = await placeOrder({
        shippingAddress: {
          fullName: form.fullName.trim(),
          phone: `+92${form.phone}`,
          email: form.email.trim(),
          city: form.city,
          address: form.address.trim(),
          postalCode: form.postalCode.trim(),
        },
        paymentMethod,
        notes: form.notes.trim(),
      });
      if (paymentUrl) {
        // Card payment: the cart stays until Stripe confirms the payment. Send the customer to Stripe's secure page.
        window.location.assign(paymentUrl);
        return;
      }
      resetLocal(); // the server already emptied the cart; clear the local copy
      show('Thank you! Your order has been placed.');
      navigate(`/order-confirmation/${order._id}`, { replace: true });
    } catch (err) {
      setServerError(errorMessage(err, 'Could not place your order'));
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-10 sm:py-14">
      <h1 className="text-center text-3xl uppercase tracking-luxe">Checkout</h1>
      <span className="gold-rule" />

      <form onSubmit={onSubmit} noValidate className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]">
        {/* ---- Shipping details ---- */}
        <div className="space-y-5">
          <h2 className="text-lg uppercase tracking-luxe">Delivery details</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Full name" name="fullName" value={form.fullName} onChange={onChange} error={errors.fullName} autoComplete="name" />
            <PhoneInput label="Mobile number" name="phone" value={form.phone} onChange={onChange} error={errors.phone} placeholder="300 1234567" />
          </div>
          <Input label="Email (optional)" name="email" type="email" value={form.email} onChange={onChange} error={errors.email} autoComplete="email" />
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="city" className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-ink-soft">City</label>
              <select
                id="city" name="city" value={form.city} onChange={onChange}
                className={`w-full border bg-white px-4 py-3 text-sm focus:border-maroon focus:outline-none ${errors.city ? 'border-sale' : 'border-ivory-200'}`}
              >
                <option value="">Select city</option>
                {/* map: one option per city from data/site.js */}
                {cities.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.city && <p className="mt-1 text-xs text-sale" role="alert">{errors.city}</p>}
            </div>
            <Input label="Postal code (optional)" name="postalCode" value={form.postalCode} onChange={onChange} inputMode="numeric" />
          </div>
          <Input label="Complete address" name="address" value={form.address} onChange={onChange} error={errors.address} placeholder="House / flat, street, area" autoComplete="street-address" />
          <Input label="Order notes (optional)" name="notes" value={form.notes} onChange={onChange} placeholder="Delivery instructions" />

          <fieldset className="border border-ivory-200 bg-white p-4">
            <legend className="px-1 text-xs font-semibold uppercase tracking-widest">Payment method</legend>
            <div className="mt-3 space-y-3">
              {methods.map((m) => {
                const hint = m.id === 'COD' ? 'Pay in cash when your order arrives' : m.id === 'STRIPE' ? 'Secure hosted checkout by Stripe. Visa, Mastercard and other supported cards' : '';
                return (
                  <label key={m.id} className={`flex items-start gap-3 text-sm ${m.enabled ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={m.id}
                      checked={paymentMethod === m.id}
                      disabled={!m.enabled}
                      onChange={() => setPaymentMethod(m.id)}
                      className="mt-1 accent-maroon"
                    />
                    <span>
                      <span className="font-medium">{m.label}</span>
                      <span className="block text-xs text-ink-soft">{m.enabled ? hint : m.note || 'Not available right now'}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* ---- Summary ---- */}
        <Card className="h-fit">
          <h2 className="text-lg uppercase tracking-luxe">Order summary</h2>
          <ul className="mt-4 divide-y divide-ivory-200">
            {items.map((l) => (
              <li key={l.key} className="flex gap-3 py-3">
                <img src={l.image} alt="" className="h-20 w-14 shrink-0 object-cover object-top" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-serif text-base">{l.name}</p>
                  <p className="text-xs text-ink-soft">
                    {[l.size && `Size ${l.size}`, l.color, `Qty ${l.quantity}`].filter(Boolean).join(' / ')}
                  </p>
                </div>
                <p className="text-sm">{formatPrice(l.price * l.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-2 border-t border-ivory-200 pt-4 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd>{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd></div>
            <div className="flex justify-between border-t border-ivory-200 pt-3 text-base font-medium">
              <dt>Total</dt><dd>{formatPrice(total)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-ink-soft">
            Payment: <span className="font-medium text-ink">{methods.find((m) => m.id === paymentMethod)?.label || 'Cash on Delivery'}</span>
          </p>
          {serverError && <p className="mt-4 text-sm text-sale" role="alert">{serverError}</p>}
          <div className="mt-6"><Button type="submit" fullWidth size="lg" loading={submitting}>{paymentMethod === 'COD' ? 'Place order' : 'Proceed to payment'}</Button></div>
          <Link to="/cart" className="mt-3 block text-center text-xs uppercase tracking-widest underline">Back to cart</Link>
        </Card>
      </form>
    </Container>
  );
}
