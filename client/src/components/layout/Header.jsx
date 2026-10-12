// ---------------------------------------------------------------------------
// Header.jsx
// Minimal luxury header (no navigation bar; the categories live in the menu):
//   [ MENU button ]      HEAVEN APPAREL      [ search | account | wishlist | cart ]
// On the home page it floats transparently over the full-screen hero with
// white text, and turns into a solid cream bar after you scroll. On other
// pages it is a solid sticky bar. A dark announcement bar sits on top.
// ---------------------------------------------------------------------------
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { brand } from '../../data/site.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { formatPrice } from '../../utils/format.js';
import { MenuIcon, SearchIcon, UserIcon, HeartIcon, CartIcon } from '../ui/Icons.jsx';
import MobileDrawer from './MobileDrawer.jsx';
import AnnouncementBar from './AnnouncementBar.jsx';
import SearchPanel from './SearchPanel.jsx';

// Small icon button with a round count badge (the badge shows even at 0)
function IconLink({ to, onClick, label, title, count, children }) {
  const inner = (
    <>
      {children}
      {count !== undefined && (
        <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-black px-1 text-[10px] font-medium leading-none text-white">
          {count}
        </span>
      )}
    </>
  );
  // colour is inherited from the header (white over the hero, dark when solid)
  const cls = 'relative p-2 transition-opacity hover:opacity-70';
  return to ? (
    <Link to={to} aria-label={label} title={title} className={cls}>{inner}</Link>
  ) : (
    <button onClick={onClick} aria-label={label} title={title} className={cls}>{inner}</button>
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

  if (!user) return <IconLink to="/login" label="Login" title="Login"><UserIcon /></IconLink>;

  return (
    <div ref={wrapRef} className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-label="My account" title={user.name} className="p-2 transition-opacity hover:opacity-70">
        <UserIcon />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-10 w-52 border border-ivory-200 bg-white py-2 text-sm text-ink shadow-soft">
          <p className="truncate px-4 py-2 text-xs text-ink-muted">{user.name} ({user.email})</p>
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
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  // useState: mobile drawer, search dropdown and "has the page been scrolled"
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const { itemCount, subtotal, openCart } = useCart();

  // useEffect: remember whether the page is scrolled (only matters on the home page)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // useCallback: stable functions so the drawer / panel effects do not re-subscribe each render
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  // Transparent (white text) only on the home page, at the very top
  const overlay = isHome && !scrolled && !searchOpen;

  return (
    // On the home page the header is `fixed` so the hero can sit underneath it
    <header className={`${isHome ? 'fixed inset-x-0' : 'sticky'} top-0 z-50`}>
      <AnnouncementBar />

      <div
        className={`transition-colors duration-300 ${
          overlay
            ? 'bg-gradient-to-b from-black/55 to-transparent text-white'
            : 'border-b border-ivory-200 bg-ivory/95 text-ink backdrop-blur'
        }`}
      >
        <div className="mx-auto grid max-w-[1500px] grid-cols-[1fr_auto_1fr] items-center px-3 py-3 sm:px-6 lg:px-10">
          {/* Left: menu button */}
          <div className="flex items-center">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="flex items-center gap-3 p-2 transition-opacity hover:opacity-70"
            >
              <MenuIcon className="h-6 w-6" />
              <span className="hidden text-sm uppercase tracking-[0.12em] sm:inline">Menu</span>
            </button>
          </div>

          {/* Centre: brand name in a Roman-capitals display face */}
          <Link to="/" className="text-center" aria-label={`${brand.name} home`}>
            <span className="block whitespace-nowrap font-logo text-[15px] font-medium uppercase tracking-[0.16em] sm:text-2xl sm:tracking-[0.2em] lg:text-[28px]">
              Heaven Apparel
            </span>
          </Link>

          {/* Right: search, account, wishlist, cart */}
          <div className="flex items-center justify-end">
            <IconLink onClick={() => setSearchOpen((o) => !o)} label="Search" title="Search"><SearchIcon /></IconLink>
            <AccountMenu user={user} isAdmin={isAdmin} onLogout={logout} />
            <IconLink to="/wishlist" label="Wishlist" title="Wishlist" count={wishlistCount}><HeartIcon /></IconLink>
            <IconLink
              onClick={openCart}
              label="Open cart"
              title={`${itemCount} item(s) / ${formatPrice(subtotal)}`}
              count={itemCount}
            >
              <CartIcon />
            </IconLink>
          </div>
        </div>
      </div>

      <SearchPanel open={searchOpen} onClose={closeSearch} />
      <MobileDrawer open={menuOpen} onClose={closeMenu} user={user} onLogout={logout} />
    </header>
  );
}
