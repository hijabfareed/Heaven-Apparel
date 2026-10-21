// ---------------------------------------------------------------------------
// MobileDrawer.jsx
// Slide-in navigation menu for small screens (opened by the hamburger).
// Closes on: backdrop click, Escape key, close button or choosing a link.
// ---------------------------------------------------------------------------
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCategories } from '../../context/CategoriesContext.jsx';
import { collections } from '../../data/collections.js';
import { CloseIcon } from '../ui/Icons.jsx';

export default function MobileDrawer({ open, onClose, user, onLogout }) {
  // category links come from the API (what the admin created), in the admin's chosen order
  const { links: navLinks } = useCategories();
  // useEffect: while the drawer is open, listen for Escape and stop the page
  // behind it from scrolling. Cleanup restores both when it closes.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60]">
      {/* Backdrop */}
      <button aria-label="Close menu" onClick={onClose} className="absolute inset-0 animate-fade-in bg-black/50" />
      {/* Panel */}
      <nav className="absolute left-0 top-0 flex h-full w-[85%] max-w-sm animate-slide-right flex-col bg-ivory shadow-soft">
        <div className="flex items-center justify-between border-b border-ivory-200 px-5 py-4">
          <span className="font-serif text-xl uppercase tracking-luxe">Menu</span>
          <button onClick={onClose} aria-label="Close menu"><CloseIcon /></button>
        </div>

        <ul className="flex-1 overflow-y-auto px-5 py-4">
          {/* navLinks.map: one list item per category link */}
          {navLinks.map((l) => (
            <li key={l.to} className="border-b border-ivory-200">
              <Link
                to={l.to}
                onClick={onClose}
                className={`block uppercase tracking-widest ${l.child ? 'py-3 pl-6 text-xs text-ink-soft' : 'py-4 text-sm'} ${l.highlight ? 'text-sale' : ''}`}
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li className="pb-2 pt-6 text-[11px] uppercase tracking-widest text-ink-muted">Collections</li>
          {/* collections.map: the three seasonal collections */}
          {collections.map((c) => (
            <li key={c.slug}>
              <Link to={`/collection/${c.slug}`} onClick={onClose} className="block py-2.5 text-sm text-ink-soft">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>

        <div className="border-t border-ivory-200 px-5 py-4 text-sm">
          {user ? (
            <div className="flex items-center justify-between">
              <span>Hi, {user.name.split(' ')[0]}</span>
              <button onClick={() => { onLogout(); onClose(); }} className="uppercase tracking-widest text-sale">Logout</button>
            </div>
          ) : (
            <div className="flex gap-6 uppercase tracking-widest">
              <Link to="/login" onClick={onClose}>Login</Link>
              <Link to="/signup" onClick={onClose}>Create account</Link>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}
