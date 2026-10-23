// components/home/NewsletterBand.jsx
// PURPOSE: the newsletter call-to-action just above the footer on the home page,
// plus a row of service promises (shipping, returns, secure payment).
import { RotateCcw, ShieldCheck, Truck } from 'lucide-react'
import NewsletterForm from '../ui/NewsletterForm'
import { site } from '../../data/site'
import { formatPrice } from '../../utils/format'

// An array of objects lets us render the three promises with one map().
const promises = [
  { icon: Truck, title: 'Free shipping', text: `On orders above ${formatPrice(site.freeShippingThreshold)}` },
  { icon: RotateCcw, title: 'Easy exchanges', text: 'Within 14 days of delivery' },
  { icon: ShieldCheck, title: 'Secure checkout', text: 'Cards, bank transfer and COD' },
]

export default function NewsletterBand() {
  return (
    <section className="border-t border-[#e6dfd2]">
      <div className="container-luxe grid gap-6 border-b border-[#e6dfd2] py-10 sm:grid-cols-3">
        {/* "Icon" starts with a capital letter so JSX treats it as a component */}
        {promises.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-4 sm:justify-center">
            <Icon size={26} strokeWidth={1.2} className="text-champagne-dark" />
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em]">{title}</p>
              <p className="text-sm text-charcoal-muted">{text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="container-luxe flex flex-col items-center py-20 text-center">
        <p className="eyebrow">The Heaven Letter</p>
        <h2 className="mt-3 text-4xl sm:text-5xl">Be the first to know</h2>
        <p className="mt-4 max-w-md text-sm text-charcoal-muted">
          New collections, private sales and styling notes from our atelier, straight to your inbox.
        </p>
        <div className="mt-8 w-full max-w-md">
          <NewsletterForm />
        </div>
      </div>
    </section>
  )
}
