// Header: luxury navigation matching pk.zainabchottani.com
// Top announcement bar with WhatsApp & currency selector,
// centered luxury brand wordmark, subnav category links, and action buttons.

import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import SearchPanel from './SearchPanel'
import { useStore } from '../context/StoreContext'
import { nav, shipping, site } from '../data/site'
import { rs } from '../utils/format'

export default function Header() {
  const { count, openDrawer, wishlist } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [location.pathname, location.search])

  const isHome = location.pathname === '/'
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const clear = isHome && !scrolled && !menuOpen && !searchOpen

  return (
    <header className={`site-header ${isHome ? 'is-home' : ''} ${clear ? 'is-clear' : ''}`}>
      {/* Top Announcement Bar matching pk.zainabchottani.com */}
      <div className="announce-bar">
        <div className="container announce-container">
          <div className="announce-left">
            <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="announce-contact">
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
              <span>{site.whatsappDisplay}</span>
            </a>
          </div>
          <div className="announce-center">
            <span>FLAT SHIPPING RS. {shipping.fee} ACROSS PAKISTAN &bull; CASH ON DELIVERY NATIONWIDE</span>
          </div>
          <div className="announce-right">
            <span className="currency-pill">PKR ₨</span>
          </div>
        </div>
      </div>

      {/* Main Brand Row */}
      <div className="container header-main-row">
        <button
          type="button"
          className="icon-btn menu-btn"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        >
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d={menuOpen ? 'M6 6l12 12M18 6L6 18' : 'M3 7h18M3 12h18M3 17h18'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>

        <Link to="/" className="brand" aria-label={`${site.name} Home`}>
          <span className="brand-name">{site.name}</span>
          <span className="brand-sub">{site.subBrand}</span>
        </Link>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSearchOpen((o) => !o)}
            aria-expanded={searchOpen}
            aria-label="Search store"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="M15.5 15.5l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>

          <Link to="/shop?saved=1" className="icon-btn badge-wrap" aria-label={`Wishlist, ${wishlist.length} saved`}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7.5 2.7c0 5.4-7.5 10-7.5 10z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
            {wishlist.length > 0 && <span className="badge">{wishlist.length}</span>}
          </Link>

          <button
            type="button"
            className="icon-btn badge-wrap cart-btn"
            onClick={openDrawer}
            aria-label={`Open shopping bag, ${count} items`}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M4 7h16l-1.2 13H5.2L4 7z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M8.5 7V5.5a3.5 3.5 0 0 1 7 0V7" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            {count > 0 && <span className="badge">{count}</span>}
          </button>
        </div>
      </div>

      {/* Sub Navigation Categories Row (Matching pk.zainabchottani.com) */}
      <nav id="main-nav" className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main Navigation">
        <div className="container nav-container">
          <ul className="nav-list">
            {nav.map((item) => (
              <li key={item.label} className={item.sub ? 'has-sub' : ''}>
                <Link to={item.to} className={item.isSale ? 'nav-sale' : ''}>
                  {item.label}
                  {item.sub && (
                    <svg viewBox="0 0 24 24" width="10" height="10" className="sub-caret" aria-hidden="true">
                      <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  )}
                </Link>
                {item.sub && (
                  <ul className="subnav">
                    {item.sub.map((s) => (
                      <li key={s.label}>
                        <Link to={s.to}>{s.label}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {searchOpen && <SearchPanel onClose={() => setSearchOpen(false)} />}
    </header>
  )
}
