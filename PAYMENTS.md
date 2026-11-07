# Online payments: setup and testing

The checkout offers three payment methods. Their state depends on configuration:

| Method | Status | Turns on when |
| --- | --- | --- |
| Cash on Delivery | Live | Always |
| Credit / Debit Card (Stripe Checkout) | Implemented, test mode | `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` are set (plus `STRIPE_PKR_PER_UNIT` when the currency is not PKR) |
| Easypaisa | Structure only, **inactive** | Easypaisa merchant guide is obtained and the signing code is implemented (see below) |

Card details are never seen by this server. Customers pay on Stripe's hosted Checkout page.

## 1. Environment variables (`server/.env`)

```bash
# Stripe (use TEST keys first: sk_test_... and whsec_...)
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_CURRENCY=usd
STRIPE_PKR_PER_UNIT=280      # PKR per 1 unit of STRIPE_CURRENCY; not needed when STRIPE_CURRENCY=pkr

# Easypaisa (leave off until activated)
EASYPAISA_ENABLED=false
EASYPAISA_STORE_ID=
EASYPAISA_HASH_KEY=
EASYPAISA_CHECKOUT_URL=
EASYPAISA_STATUS_URL=
```

`CLIENT_URL` must be the public address of the React app: Stripe redirects the customer back to `${CLIENT_URL}/payment/success/...`.

## 2. Stripe webhook

Stripe must be able to reach `POST /api/payments/stripe/webhook`. The server only trusts events whose signature it can verify with `STRIPE_WEBHOOK_SECRET`.

**Local testing** with the Stripe CLI:

```bash
stripe listen --forward-to localhost:5000/api/payments/stripe/webhook
```

The CLI prints a `whsec_...` signing secret. Put that value in `STRIPE_WEBHOOK_SECRET`.

**Production:** in the Stripe Dashboard create a webhook endpoint `https://<your-api-domain>/api/payments/stripe/webhook` and subscribe to:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `checkout.session.async_payment_failed`
- `checkout.session.expired`
- `charge.refunded`

Copy that endpoint's signing secret into `STRIPE_WEBHOOK_SECRET`.

## 3. How a card payment flows

1. Checkout sends the delivery details and `paymentMethod: "STRIPE"`. The server recalculates prices from the database. The browser's total is never used.
2. The server reserves stock, creates the order (`payment.status = Pending`) and creates a Stripe Checkout Session (expires after 31 minutes). The cart is kept until the payment is confirmed.
3. The browser is redirected to Stripe's page.
4. On return, `/payment/success/:id` asks the server to check the session with Stripe. The page only says "successful" when the server has `payment.status = Paid`.
5. The signed webhook also marks the order Paid. Both paths use the same idempotent code, so a payment is processed once.
6. Amount and currency must match what the server created, otherwise the order is not marked Paid.

## 4. Testing

Automated (no Stripe account needed):

```bash
cd server
npm test        # 90 tests: existing API tests + payment tests (stubbed Stripe, real signed webhooks)
```

Manual with Stripe test mode:

- Successful card: `4242 4242 4242 4242`, any future expiry, any CVC.
- Declined card: `4000 0000 0000 9995` (insufficient funds) or `4000 0000 0000 0002` (generic decline).
- Cancel: press "Back" on the Stripe page. The order is kept, the session is closed and stock is released. Use "Retry payment" to pay again.

## 5. Order and payment states

- **Order status** (fulfilment): Pending, Processing, Shipped, Delivered, Cancelled.
- **Payment status**: Pending, Processing (bank still clearing), Paid, Failed, Cancelled, Refunded.

Only the server changes `payment.status`, and only after gateway confirmation. Admins cannot set a payment to Paid by hand. A paid order must be refunded before it can be cancelled.

Stock is reserved when an order is placed. It goes back when the payment ends unpaid (cancelled, failed or expired) or when an admin cancels the order. It is not returned on refund, because the goods may already have left the shop.

## 6. Refunds

Admins open the order and press **Refund through Stripe** (only for paid card orders). Only full refunds are supported. Partial refunds made in the Stripe Dashboard are logged but not recorded.

## 7. Easypaisa: what is needed before it can be turned on

The official Easypaisa merchant portal does not publish its integration documentation openly. Get these from Easypaisa after merchant onboarding:

1. The merchant integration guide (exact request fields, the signature/hash algorithm and parameter order, the sandbox and production URLs, the callback fields and the status-inquiry API).
2. Store ID, hash key and sandbox credentials.

Then implement `signRequest`, `verifyCallbackSignature` and `inquireStatus` in `server/services/payments/easypaisaService.js`, set `EASYPAISA_SPEC_IMPLEMENTED = true` there, and set `EASYPAISA_ENABLED=true`. Until then the checkout shows Easypaisa as unavailable and every Easypaisa endpoint returns 503.

## 8. Before going live

- Use live keys only in production. Never commit `.env`.
- Stripe account: Stripe's supported business countries should be checked for your business before relying on it. Pakistan-registered businesses generally cannot open a Stripe merchant account directly.
- Set `STRIPE_PKR_PER_UNIT` to a rate you are willing to apply, or use a currency your Stripe account settles in.
- Confirm the tax position: `TAX_RATE` in `server/utils/constants.js` is 0.
