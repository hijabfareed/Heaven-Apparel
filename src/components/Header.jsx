// Header: announcement bar, brand, navigation with dropdowns, and action buttons.
// Sticky, so the bag and search are always one click away.

import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import SearchPanel from './SearchPanel'
import { useStore } from '../context/StoreContext'
import { nav, shipping, site } from '../data/site'
import { rs } from '../utils/format'

export default function Header() {
  const { count, openDrawer, wishlist } = useStore()
  const [menuOpen, setMenuOpen] = useState(false) // mobile menu
  const [searchOpen, setSearchOpen] = useState(false)
  const location = useLocation()

  // Close the mobile menu and search whenever the page (or its filters) changes.
  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [location.pathname, location.search])

  // On the home page the header floats over the photo slideshow and stays
  // see-through until the visitor scrolls (or opens the menu or search).
  const isHome = location.pathname === '/'
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const clear = isHome && !scrolled && !menuOpen && !searchOpen

  return (
    <header className={`site-header ${isHome ? 'is-home' : ''} ${clear ? 'is-clear' : ''}`}>
      <p className="announce">
        Free delivery on orders above {rs(shipping.freeOver)}. Cash on delivery across Pakistan.
      </p>

      <div className="container header-row">
        {/* Menu button: only visible on small screens (see CSS) */}
        <button
          type="button"
          className="icon-btn menu-btn"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        >
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d={menuOpen ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>

        <Link to="/" className="brand" aria-label={`${site.name} home`}>
          {site.name}
        </Link>

        <nav id="main-nav" className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main">
          <ul className="nav-list">
            {nav.map((item) => (
              <li key={item.label} className={item.sub ? 'has-sub' : ''}>
                <Link to={item.to} className={item.label === 'Sale' ? 'nav-sale' : ''}>
                  {item.label}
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
        </nav>

        <div className="header-actions">
          <button type="button" className="icon-btn" onClick={() => setSearchOpen((o) => !o)} aria-expanded={searchOpen} aria-label="Search">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M15 15l5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
          <Link to="/shop?saved=1" className="icon-btn badge-wrap" aria-label={`Wishlist, ${wishlist.length} saved`}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7.5 2.7c0 5.4-7.5 10-7.5 10z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
            {wishlist.length > 0 && <span className="badge">{wishlist.length}</span>}
          </Link>
          <button type="button" className="icon-btn badge-wrap" onClick={openDrawer} aria-label={`Open bag, ${count} items`}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M5 8h14l-1 12H6L5 8z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M9 8V6.5a3 3 0 0 1 6 0V8" fill="none" stroke="currentColor" strokeWidth="1.8" />
            </svg>
            {count > 0 && <span className="badge">{count}</span>}
          </button>
        </div>
      </div>

      {searchOpen && <SearchPanel onClose={() => setSearchOpen(false)} />}
    </header>
  )
}
