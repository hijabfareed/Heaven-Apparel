// components/layout/MenuDrawer.jsx
// PURPOSE: the slide-in menu that opens from the header's MENU button on every
// screen size (the site has no navigation bar, like a couture house's site).
// Uses React-Bootstrap's <Offcanvas> (a panel that slides in from the side with
// a dark backdrop, focus trapping and Esc-to-close built in).
//
// DATA FLOW: Header owns the open state and passes show + onHide as props.
// Links are built from data/site.js and data/collections.js.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Offcanvas from 'react-bootstrap/Offcanvas'
import { ChevronDown, Heart, Package, User } from 'lucide-react'
import { mainNav } from '../../data/site'
import SmartImage from '../ui/SmartImage'
import { categories, collections } from '../../data/collections'
import Wordmark from '../ui/Wordmark'

export default function MenuDrawer({ show, onHide, onOpenAccount }) {
  // Which sub-list is expanded: 'collections', 'categories' or null.
  const [openGroup, setOpenGroup] = useState('collections')

  // Toggle helper: clicking the open group closes it, clicking another opens that one.
  const toggleGroup = (name) => setOpenGroup((current) => (current === name ? null : name))

  return (
    <Offcanvas show={show} onHide={onHide} placement="start" className="!w-[88vw] max-w-md bg-ivory-card">
      <Offcanvas.Header closeButton className="border-b border-[#e6dfd2] px-6">
        <Offcanvas.Title as="div">
          <Wordmark />
        </Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body className="px-6">
        {/* Top-level links (filter() skips "Collections", which is shown as a group below) */}
        <ul className="mb-6 space-y-4 border-b border-[#e6dfd2] pb-6">
          {mainNav
            .filter((item) => !item.mega)
            .map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to}
                  className={`font-serif text-2xl ${item.highlight ? 'text-sale' : 'text-charcoal'}`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
        </ul>

        <MenuGroup title="Collections" open={openGroup === 'collections'} onToggle={() => toggleGroup('collections')}>
          {collections.map((c) => (
            <Link key={c.slug} to={`/collections/${c.slug}`} className="block py-1.5 text-sm">
              {c.name}
            </Link>
          ))}
        </MenuGroup>

        <MenuGroup title="Categories" open={openGroup === 'categories'} onToggle={() => toggleGroup('categories')}>
          {categories.map((c) => (
            <Link key={c.slug} to={`/collections/${c.slug}`} className="block py-1.5 text-sm">
              {c.name}
            </Link>
          ))}
        </MenuGroup>

        {/* Featured collection card: collections[0] is the newest (Kehkashan) */}
        <Link to={`/collections/${collections[0].slug}`} className="group relative mt-8 block overflow-hidden">
          <SmartImage fallbackLabel=""
            src={collections[0].image}
            alt={collections[0].name}
            className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/75 to-transparent" />
          <div className="absolute bottom-4 left-4 text-ivory">
            <p className="text-[10px] uppercase tracking-[0.25em] text-champagne-light">{collections[0].tagline}</p>
            <p className="font-serif text-2xl">{collections[0].name}</p>
          </div>
        </Link>

        <div className="mt-8 space-y-4 text-sm">
          <button
            type="button"
            className="flex items-center gap-3"
            onClick={() => {
              onHide()
              onOpenAccount()
            }}
          >
            <User size={18} strokeWidth={1.5} /> Sign in
          </button>
          <Link to="/wishlist" className="flex items-center gap-3">
            <Heart size={18} strokeWidth={1.5} /> Wishlist
          </Link>
          <Link to="/track-order" className="flex items-center gap-3">
            <Package size={18} strokeWidth={1.5} /> Track order
          </Link>
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  )
}

// An expandable heading with a list underneath. "children" is whatever JSX the
// parent puts between <MenuGroup> and </MenuGroup>.
function MenuGroup({ title, open, onToggle, children }) {
  return (
    <div className="border-b border-[#e6dfd2] py-3">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-2 text-xs font-medium uppercase tracking-[0.2em]"
      >
        {title}
        <ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {/* && renders the right side only when "open" is true */}
      {open && <div className="pb-2 pl-1">{children}</div>}
    </div>
  )
}
