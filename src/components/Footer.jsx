// Footer: brand statement, shop links, help links, newsletter.

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { categories } from '../data/products'
import { site } from '../data/site'

export default function Footer() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)

  const subscribe = (e) => {
    e.preventDefault()
    // No backend yet: this is where a fetch() to your mailing list API would go.
    if (/^\S+@\S+\.\S+$/.test(email)) setDone(true)
  }

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <p className="brand brand-light">{site.name}</p>
          <p>Unstitched cloth, ready to wear, formal wear and shawls for women, delivered across Pakistan.</p>
        </div>

        <nav aria-label="Shop">
          <h2 className="footer-h">Shop</h2>
          <ul>
            {categories.map((c) => (
              <li key={c.id}>
                <Link to={`/shop?cat=${c.id}`}>{c.label}</Link>
              </li>
            ))}
            <li>
              <Link to="/shop?sale=1">Sale</Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Help">
          <h2 className="footer-h">Help</h2>
          <ul>
            <li>
              <Link to="/contact">Contact us</Link>
            </li>
            <li>
              <Link to="/contact#faq">Delivery and exchange</Link>
            </li>
            <li>
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">
                WhatsApp {site.whatsappDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </li>
          </ul>
        </nav>

        <form onSubmit={subscribe} className="footer-news">
          <h2 className="footer-h">New arrivals in your inbox</h2>
          {done ? (
            <p role="status">Thank you. You're on the list.</p>
          ) : (
            <>
              <label htmlFor="news-email" className="sr-only">
                Email address
              </label>
              <input id="news-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" required />
              <button type="submit" className="btn btn-gold">
                Subscribe
              </button>
            </>
          )}
        </form>
      </div>
      <p className="container footer-legal">&copy; 2026 {site.name}. Sample store built as an internship project.</p>
    </footer>
  )
}
