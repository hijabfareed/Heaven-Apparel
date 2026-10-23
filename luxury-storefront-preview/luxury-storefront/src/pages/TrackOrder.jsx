// pages/TrackOrder.jsx
// PURPOSE: enter an order number to see its delivery progress.
// There is no backend yet, so it looks the number up in demoOrders
// (data/site.js). Try HA-10245, HA-10198 or HA-10077.
//
// DATA FLOW: input (state) -> submit -> look up demoOrders[orderNumber] ->
// result (state) -> progress bar of orderSteps.
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Package } from 'lucide-react'
import { demoOrders, orderSteps } from '../data/site'
import PageHeader from '../components/ui/PageHeader'
import useDocumentTitle from '../hooks/useDocumentTitle'

export default function TrackOrder() {
  useDocumentTitle('Track Your Order')
  const [orderNumber, setOrderNumber] = useState('')
  const [email, setEmail] = useState('')
  // undefined = not searched yet, null = not found, object = found
  const [result, setResult] = useState(undefined)

  const handleSubmit = (e) => {
    e.preventDefault()
    const key = orderNumber.trim().toUpperCase()
    // Look the key up in the demo orders object. Found: copy its fields into a new
    // object with the order number added. Not found: store null.
    setResult(demoOrders[key] ? { number: key, ...demoOrders[key] } : null)
  }

  return (
    <>
      <PageHeader eyebrow="Customer care" title="Track Your Order" text="Enter the order number from your confirmation email." crumbs={[{ label: 'Track Order' }]} />

      <div className="container-luxe max-w-2xl py-14 lg:py-20">
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
          <input value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="Order number e.g. HA-10245" required className="input-luxe" />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="input-luxe" />
          <button type="submit" className="btn-luxe">
            Track
          </button>
        </form>
        <p className="mt-3 text-xs text-charcoal-muted">Demo order numbers: {Object.keys(demoOrders).join(', ')}</p>

        {result === null && <p className="mt-10 text-center text-sm text-sale">We could not find that order. Please check the number and try again.</p>}

        {result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-10 bg-ivory p-8">
            <div className="flex items-center gap-4">
              <Package size={28} strokeWidth={1.2} className="text-champagne-dark" />
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-charcoal-muted">Order {result.number}</p>
                <p className="font-serif text-3xl">{result.status}</p>
                <p className="text-sm text-charcoal-muted">
                  {result.city} · {result.eta}
                </p>
              </div>
            </div>

            {/* Progress steps: a step is "done" when its position is <= result.step */}
            <ol className="mt-10 grid grid-cols-4 gap-2">
              {orderSteps.map((label, index) => {
                const done = index + 1 <= result.step
                return (
                  <li key={label} className="flex flex-col items-center text-center">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-full border ${done ? 'border-charcoal bg-charcoal text-ivory' : 'border-[#ddd4c4] text-charcoal-muted'}`}>
                      {done ? <Check size={16} /> : index + 1}
                    </span>
                    <span className={`mt-3 text-[10px] uppercase tracking-[0.15em] ${done ? 'text-charcoal' : 'text-charcoal-muted'}`}>{label}</span>
                  </li>
                )
              })}
            </ol>
          </motion.div>
        )}
      </div>
    </>
  )
}
