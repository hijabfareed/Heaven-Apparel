// Footer: matching pk.zainabchottani.com structure with ABOUT THE BRAND,
// CUSTOMER CARE, CONTACT US, and NEWSLETTER SUBSCRIPTION.

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../data/site'

export default function Footer() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)

  const subscribe = (e) => {
    e.preventDefault()
    if (/^\S+@\S+\.\S+$/.test(email)) setDone(true)
  }

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        {/* Column 1: ABOUT THE BRAND */}
        <div className="footer-col">
          <h3 className="footer-heading">ABOUT THE BRAND</h3>
          <ul className="footer-links">
            <li>
              <Link to="/contact">About Us</Link>
            </li>
            <li>
              <Link to="/contact#faq">FAQs</Link>
            </li>
            <li>
              <Link to="/contact">Store Locator</Link>
            </li>
            <li>
              <Link to="/shop?cat=formal">The Couture Atelier</Link>
            </li>
            <li>
              <Link to="/shop?sort=new">New In</Link>
            </li>
            <li>
              <Link to="/fabrics">Fabric Guide</Link>
            </li>
          </ul>
        </div>

        {/* Column 2: CUSTOMER CARE */}
        <div className="footer-col">
          <h3 className="footer-heading">CUSTOMER CARE</h3>
          <ul className="footer-links">
            <li>
              <Link to="/contact">Contact Customer Care</Link>
            </li>
            <li>
              <Link to="/contact#faq">Shipping &amp; Handling</Link>
            </li>
            <li>
              <Link to="/contact#faq">Returns &amp; Exchanges</Link>
            </li>
            <li>
              <Link to="/contact#faq">Order Tracking</Link>
            </li>
            <li>
              <Link to="/contact#faq">Privacy Policy</Link>
            </li>
          </ul>
        </div>

        {/* Column 3: CONTACT US */}
        <div className="footer-col">
          <h3 className="footer-heading">CONTACT US</h3>
          <ul className="footer-contact-list">
            <li>
              <span className="contact-label">WhatsApp Helpline:</span>
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="contact-link">
                {site.whatsappDisplay}
              </a>
            </li>
            <li>
              <span className="contact-label">Email Support:</span>
              <a href={`mailto:${site.email}`} className="contact-link">
                {site.email}
              </a>
            </li>
            <li>
              <span className="contact-label">Boutique Hours:</span>
              <span>{site.hours}</span>
            </li>
            <li>
              <span className="contact-label">Flagship Store:</span>
              <span>{site.address}</span>
            </li>
          </ul>
        </div>

        {/* Column 4: NEWSLETTER SUBSCRIPTION */}
        <div className="footer-col">
          <h3 className="footer-heading">NEWSLETTER SUBSCRIPTION</h3>
          <p className="footer-news-desc">
            Subscribe to receive priority updates, access to exclusive bridal previews, and seasonal drops.
          </p>
          <form onSubmit={subscribe} className="footer-news-form">
            {done ? (
              <p className="news-success" role="status">Thank you for subscribing to Heaven Apparel.</p>
            ) : (
              <div className="news-input-wrap">
                <label htmlFor="news-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="news-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                />
                <button type="submit" className="news-btn">
                  Subscribe
                </button>
              </div>
            )}
          </form>

          <div className="footer-payments">
            <span className="payment-badge">Cash on Delivery</span>
            <span className="payment-badge">Visa</span>
            <span className="payment-badge">Mastercard</span>
            <span className="payment-badge">Bank Transfer</span>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <p className="footer-copy">
          &copy; 2026 {site.name.toUpperCase()}. ALL RIGHTS RESERVED. EXCLUSIVE CLOTHING BRAND PAKISTAN.
        </p>
      </div>
    </footer>
  )
}
