// ---------------------------------------------------------------------------
// Header.jsx
// Sticky site header following the reference layout:
//   [menu (mobile)]   centred LOGO   [search | account | wishlist(n) | cart(n / Rs.)]
//   category navigation row (desktop)
// Auth state is added on Day 5; the cart counter becomes live on Day 12.
// ---------------------------------------------------------------------------
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { navLinks, brand } from '../../data/site.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { formatPrice } from '../../utils/format.js';
import { MenuIcon, SearchIcon, UserIcon, HeartIcon, BagIcon } from '../ui/Icons.jsx';
import MobileDrawer from './MobileDrawer.jsx';
import AnnouncementBar from './AnnouncementBar.jsx';
import SearchPanel from './SearchPanel.jsx';

// Small icon button with an optional numeric badge
function IconLink({ to, onClick, label, count, children }) {
  const inner = (
    <>
      {children}
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-white">
          {count}
        </span>
      )}
    </>
  );
  const cls = 'relative p-2 text-ink transition-colors hover:text-gold';
  return to ? (
    <Link to={to} aria-label={label} className={cls}>{inner}</Link>
  ) : (
    <button onClick={onClick} aria-label={label} className={cls}>{inner}</button>
  );
}

// Account icon: link to /login for guests, small dropdown (orders, admin, logout) when signed in
function AccountMenu({ user, isAdmin, onLogout }) {
  // useState: dropdown open/closed
  const [open, setOpen] = useState(false);
  // useRef: points at the wrapper so we can detect clicks outside of it
  const wrapRef = useRef(null);

  // useEffect: close the dropdown when the user clicks anywhere else
  useEffect(() => {
    const onDocClick = (e) => wrapRef.current && !wrapRef.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  if (!user) return <IconLink to="/login" label="Login"><UserIcon /></IconLink>;

  return (
    <div ref={wrapRef} className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-label="My account" className="flex items-center gap-2 p-2 hover:text-gold">
        <UserIcon />
        <span className="hidden max-w-[90px] truncate text-xs xl:inline">{user.name.split(' ')[0]}</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-10 w-48 border border-ivory-200 bg-white py-2 text-sm shadow-soft">
          <p className="truncate px-4 py-2 text-xs text-ink-muted">{user.email}</p>
          <Link to="/orders" onClick={() => setOpen(false)} className="block px-4 py-2 hover:bg-ivory-100">My orders</Link>
          {isAdmin && <Link to="/admin" onClick={() => setOpen(false)} className="block px-4 py-2 hover:bg-ivory-100">Admin panel</Link>}
          <button onClick={() => { setOpen(false); onLogout(); }} className="block w-full px-4 py-2 text-left text-sale hover:bg-ivory-100">
            Logout
          </button>
        </div>
      )}
    </div>
  );
}

export default function Header() {
  // useState: whether the mobile drawer is open
  const [menuOpen, setMenuOpen] = useState(false);
  // useState: whether the search dropdown is open
  const [searchOpen, setSearchOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const { itemCount, subtotal, openCart } = useCart();

  // useCallback: stable function so MobileDrawer's effect does not re-subscribe each render
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  return (
    <header className="sticky top-0 z-50 bg-ivory/95 shadow-[0_1px_0_rgba(184,146,79,0.35)] backdrop-blur">
      <AnnouncementBar />

      <div className="border-b border-ivory-200">
        <div className="mx-auto grid max-w-[1400px] grid-cols-[1fr_auto_1fr] items-center px-3 py-3 sm:px-6 lg:px-10">
          {/* Left: hamburger on mobile, search on desktop */}
          <div className="flex items-center">
            <button onClick={() => setMenuOpen(true)} aria-label="Open menu" className="p-2 lg:hidden">
              <MenuIcon className="h-6 w-6" />
            </button>
            <div className="hidden lg:block">
              <IconLink onClick={() => setSearchOpen((o) => !o)} label="Search"><SearchIcon /></IconLink>
            </div>
          </div>

          {/* Centre: logo */}
          <Link to="/" className="text-center" aria-label={`${brand.name} home`}>
            <span className="block font-serif text-3xl font-medium uppercase leading-none tracking-luxe text-maroon sm:text-4xl">
              Heaven
            </span>
            <span className="-mt-0.5 block font-script text-xl leading-none text-gold sm:text-2xl">Apparel</span>
          </Link>

          {/* Right: icons */}
          <div className="flex items-center justify-end gap-0.5 sm:gap-1">
            <div className="lg:hidden"><IconLink onClick={() => setSearchOpen((o) => !o)} label="Search"><SearchIcon /></IconLink></div>
            <AccountMenu user={user} isAdmin={isAdmin} onLogout={logout} />
            <IconLink to="/wishlist" label="Wishlist" count={wishlistCount}><HeartIcon /></IconLink>
            <button
              onClick={openCart}
              aria-label="Open cart"
              className="relative flex items-center gap-2 p-2 text-ink transition-colors hover:text-gold"
            >
              <BagIcon />
              <span className="hidden text-xs sm:inline">{itemCount} / {formatPrice(subtotal)}</span>
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-white sm:hidden">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Desktop category navigation */}
        <nav className="hidden justify-center gap-9 pb-3 lg:flex" aria-label="Main">
          {/* navLinks.map: renders one link per category */}
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `border-b pb-1 text-xs font-medium uppercase tracking-widest transition-colors ${
                  isActive ? 'border-gold text-gold' : 'border-transparent hover:border-gold'
                } ${l.highlight ? 'text-sale' : ''}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <SearchPanel open={searchOpen} onClose={closeSearch} />
      <MobileDrawer open={menuOpen} onClose={closeMenu} user={user} onLogout={logout} />
    </header>
  );
}
