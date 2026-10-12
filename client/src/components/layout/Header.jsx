// ---------------------------------------------------------------------------
// Header.jsx
// Sticky site header following the reference layout:
//   [menu (mobile)]   centred LOGO   [search | account | wishlist(n) | cart(n / Rs.)]
//   category navigation row (desktop)
// Auth state is added on Day 5; the cart counter becomes live on Day 12.
// ---------------------------------------------------------------------------
import { useCallback, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { navLinks, brand } from '../../data/site.js';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { formatPrice } from '../../utils/format.js';
import { MenuIcon, SearchIcon, UserIcon, HeartIcon, BagIcon } from '../ui/Icons.jsx';
import MobileDrawer from './MobileDrawer.jsx';
import AnnouncementBar from './AnnouncementBar.jsx';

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

export default function Header({ user = null, onLogout = () => {} }) {
  // useState: whether the mobile drawer is open
  const [menuOpen, setMenuOpen] = useState(false);
  const { count: wishlistCount } = useWishlist();
  const { itemCount, subtotal, openCart } = useCart();

  // useCallback: stable function so MobileDrawer's effect does not re-subscribe each render
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <header className="sticky top-0 z-50 bg-ivory/95 backdrop-blur">
      <AnnouncementBar />

      <div className="border-b border-ivory-200">
        <div className="mx-auto grid max-w-[1400px] grid-cols-[1fr_auto_1fr] items-center px-3 py-3 sm:px-6 lg:px-10">
          {/* Left: hamburger on mobile, search on desktop */}
          <div className="flex items-center">
            <button onClick={() => setMenuOpen(true)} aria-label="Open menu" className="p-2 lg:hidden">
              <MenuIcon className="h-6 w-6" />
            </button>
            <div className="hidden lg:block">
              <IconLink to="/search" label="Search"><SearchIcon /></IconLink>
            </div>
          </div>

          {/* Centre: logo */}
          <Link to="/" className="text-center" aria-label={`${brand.name} home`}>
            <span className="block font-serif text-2xl font-semibold uppercase tracking-luxe text-emerald sm:text-3xl">
              Heaven
            </span>
            <span className="-mt-1 block text-[10px] uppercase tracking-[0.5em] text-gold">Apparel</span>
          </Link>

          {/* Right: icons */}
          <div className="flex items-center justify-end gap-0.5 sm:gap-1">
            <div className="lg:hidden"><IconLink to="/search" label="Search"><SearchIcon /></IconLink></div>
            <IconLink to={user ? '/orders' : '/login'} label={user ? 'My account' : 'Login'}><UserIcon /></IconLink>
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

      <MobileDrawer open={menuOpen} onClose={closeMenu} user={user} onLogout={onLogout} />
    </header>
  );
}
