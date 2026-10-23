// components/layout/Header.jsx
// PURPOSE: the sticky site header, laid out like a couture house's:
//   LEFT   a "MENU" button that slides in the menu drawer (no navigation bar)
//   CENTRE the brand wordmark
//   RIGHT  search, account, wishlist (with count) and cart (with count)
// On the home page it starts transparent over the hero and turns solid on scroll.
//
// DATA FLOW:
//   - Wishlist and cart counts come from WishlistContext / CartContext.
//   - Clicking the cart calls openCart() from CartContext -> CartDrawer opens.
//   - Clicking search calls onOpenSearch (a prop from Layout) -> SearchOverlay opens.
//   - Clicking MENU sets menuOpen -> MenuDrawer slides in with all the links.
//   - useScrolled() tells us if the user scrolled, to switch transparent -> solid.
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Heart, Menu, Search, ShoppingCart, User } from 'lucide-react'
import Wordmark from '../ui/Wordmark'
import MenuDrawer from './MenuDrawer'
import AccountModal from './AccountModal'
import useScrolled from '../../hooks/useScrolled'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'

export default function Header({ transparentAtTop, onOpenSearch }) {
  const scrolled = useScrolled(40)
  const location = useLocation()
  const { count: cartCount, openCart } = useCart()
  const { count: wishlistCount } = useWishlist()

  // Local UI state: is the menu drawer open, is the sign-in modal open.
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)

  // Close the menu whenever the URL changes (the user clicked a link in it).
  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname, location.search])

  // See-through only on the home page while still at the top of the page.
  const transparent = transparentAtTop && !scrolled

  // Class strings chosen with the ternary operator: condition ? a : b
  const shell = transparent
    ? 'bg-transparent text-white border-transparent'
    : 'bg-ivory-card/95 text-charcoal border-[#e6dfd2] shadow-sm backdrop-blur-md'

  return (
    <header className={`border-b transition-colors duration-500 ${shell}`}>
      <div className="container-luxe grid h-16 grid-cols-[1fr_auto_1fr] items-center lg:h-20">
        {/* LEFT: hamburger icon + the word MENU */}
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            className="-ml-1 flex items-center gap-3 p-1"
          >
            <Menu size={24} strokeWidth={1.4} />
            <span className="hidden text-[13px] font-medium uppercase tracking-[0.06em] sm:inline">Menu</span>
          </button>
          {/* On phones search sits here, so both sides hold two icons and the logo stays centred */}
          <IconButton label="Search" onClick={onOpenSearch} className="ml-1 sm:hidden">
            <Search size={22} strokeWidth={1.4} />
          </IconButton>
        </div>

        {/* CENTRE: the wordmark (grid column "auto" keeps it perfectly centred) */}
        <Wordmark light={transparent} />

        {/* RIGHT: icons. On phones search moves to the left and account is in the menu. */}
        <div className="flex items-center justify-end gap-2 sm:gap-4">
          <IconButton label="Search" onClick={onOpenSearch} className="hidden sm:inline-flex">
            <Search size={22} strokeWidth={1.4} />
          </IconButton>
          <IconButton label="Account" onClick={() => setAccountOpen(true)} className="hidden sm:inline-flex">
            <User size={22} strokeWidth={1.4} />
          </IconButton>
          <Link to="/wishlist" aria-label={`Wishlist, ${wishlistCount} items`} className="relative inline-flex p-1.5">
            <Heart size={22} strokeWidth={1.4} />
            <CountBadge count={wishlistCount} />
          </Link>
          <IconButton label={`Cart, ${cartCount} items`} onClick={openCart}>
            <ShoppingCart size={22} strokeWidth={1.4} />
            <CountBadge count={cartCount} />
          </IconButton>
        </div>
      </div>

      <MenuDrawer show={menuOpen} onHide={() => setMenuOpen(false)} onOpenAccount={() => setAccountOpen(true)} />
      <AccountModal show={accountOpen} onHide={() => setAccountOpen(false)} />
    </header>
  )
}

// Small helper components kept in the same file because only Header uses them.
function IconButton({ label, onClick, children, className = '' }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={`relative inline-flex p-1.5 ${className}`}>
      {children}
    </button>
  )
}

// A small black circle with the number, always shown (0 included), like the reference.
function CountBadge({ count }) {
  return (
    <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-charcoal px-1 text-[10px] font-semibold leading-none text-white ring-1 ring-white/70">
      {count}
    </span>
  )
}
