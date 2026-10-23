// components/layout/Footer.jsx
// PURPOSE: the dark footer with brand intro, contact details, link columns,
// social icons and a newsletter form.
// DATA FLOW: all text and links come from data/site.js (site, footerColumns).
import { Link } from 'react-router-dom'
import { Clock, Mail, MessageCircle, Phone } from 'lucide-react'
import { footerColumns, site } from '../../data/site'
import { whatsappChatLink } from '../../utils/whatsapp'
import NewsletterForm from '../ui/NewsletterForm'
import SocialIcon from '../ui/SocialIcons'

export default function Footer() {
  // new Date().getFullYear() keeps the copyright year current automatically.
  const year = new Date().getFullYear()

  return (
    <footer className="bg-charcoal text-ivory">
      <div className="container-luxe grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12 lg:py-20">
        {/* Brand + contact */}
        <div className="lg:col-span-4">
          <p className="font-serif text-3xl tracking-[0.18em]">{site.brand.toUpperCase()}</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/60">
            Luxury Pakistani bridals, formals and pret, hand finished in our atelier and delivered worldwide.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-ivory/80">
            <li className="flex items-center gap-3">
              <Mail size={16} className="text-champagne" />
              <a href={`mailto:${site.email}`} className="hover:text-champagne-light">{site.email}</a>
            </li>
            <li className="flex items-center gap-3">
              <Phone size={16} className="text-champagne" />
              <a href={`tel:${site.phoneLink}`} className="hover:text-champagne-light">{site.phoneDisplay}</a>
            </li>
            <li className="flex items-center gap-3">
              <MessageCircle size={16} className="text-champagne" />
              <a href={whatsappChatLink()} target="_blank" rel="noreferrer" className="hover:text-champagne-light">Chat on WhatsApp</a>
            </li>
            <li className="flex items-center gap-3">
              <Clock size={16} className="text-champagne" />
              <span>{site.hours}</span>
            </li>
          </ul>
        </div>

        {/* Link columns from data */}
        {footerColumns.map((column) => (
          <div key={column.title} className="lg:col-span-2">
            <p className="mb-5 text-[11px] font-medium uppercase tracking-[0.22em] text-champagne">{column.title}</p>
            <ul className="space-y-3 text-sm text-ivory/70">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="link-underline hover:text-ivory">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {/* Newsletter + socials */}
        <div className="md:col-span-2 lg:col-span-2">
          <p className="mb-5 text-[11px] font-medium uppercase tracking-[0.22em] text-champagne">Newsletter</p>
          <p className="mb-2 text-sm text-ivory/70">First access to new collections and private sales.</p>
          <NewsletterForm dark />
          <div className="mt-8 flex gap-4">
            {site.socials.map((s) => (
              <a key={s.name} href={s.href} target="_blank" rel="noreferrer" aria-label={s.name} className="text-ivory/70 transition hover:text-champagne">
                <SocialIcon name={s.name} />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-ivory/10">
        <div className="container-luxe flex flex-col items-center justify-between gap-3 py-6 text-[11px] uppercase tracking-[0.18em] text-ivory/50 sm:flex-row">
          <p>&copy; {year} {site.brand}. All rights reserved.</p>
          <p>Visa · Mastercard · Bank transfer · Cash on delivery</p>
        </div>
      </div>
    </footer>
  )
}
