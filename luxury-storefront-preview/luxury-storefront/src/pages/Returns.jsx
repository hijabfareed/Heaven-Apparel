// pages/Returns.jsx
// PURPOSE: the Returns & Exchanges policy, with a simple 3-step "how it works".
// DATA FLOW: contact details from data/site.js; everything else is page copy.
import { Link } from 'react-router-dom'
import { site } from '../data/site'
import PageHeader from '../components/ui/PageHeader'
import useDocumentTitle from '../hooks/useDocumentTitle'

const steps = [
  { title: 'Request', text: `Email ${site.email} with your order number within 14 days of delivery.` },
  { title: 'Pack', text: 'Place the unworn piece with all tags in its original packaging.' },
  { title: 'Exchange', text: 'Our courier collects it. Your exchange or store credit is issued within 7 working days.' },
]

export default function Returns() {
  useDocumentTitle('Returns & Exchanges')

  return (
    <>
      <PageHeader eyebrow="Customer care" title="Returns & Exchanges" crumbs={[{ label: 'Returns & Exchanges' }]} />

      <section className="container-luxe grid gap-6 py-14 md:grid-cols-3">
        {steps.map((step, index) => (
          <div key={step.title} className="border border-[#e6dfd2] p-8">
            <p className="font-serif text-5xl text-champagne">0{index + 1}</p>
            <h2 className="mt-3 text-2xl">{step.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">{step.text}</p>
          </div>
        ))}
      </section>

      <section className="container-luxe max-w-3xl pb-20">
        <div className="prose-luxe">
          <h2>Eligible items</h2>
          <ul>
            <li>Ready-to-wear (casual and luxury pret) can be exchanged for a different size or style within 14 days.</li>
            <li>Items must be unworn, unwashed and have all original tags attached.</li>
            <li>Unstitched fabric can be exchanged if the fabric has not been cut.</li>
          </ul>
          <h2>Final sale</h2>
          <ul>
            <li>Made-to-order formals, bridals and ZC Couture pieces.</li>
            <li>Sale items and anything altered at the customer's request.</li>
          </ul>
          <h2>Damaged or incorrect items</h2>
          <p>
            If something arrives damaged or is not what you ordered, contact us within 48 hours at {site.email} or {site.phoneDisplay} with
            photos and we will replace it at no cost.
          </p>
          <p>
            Need help? <Link to="/contact" className="link-underline text-charcoal">Contact customer care</Link> or{' '}
            <Link to="/track-order" className="link-underline text-charcoal">track your order</Link>.
          </p>
        </div>
      </section>
    </>
  )
}
