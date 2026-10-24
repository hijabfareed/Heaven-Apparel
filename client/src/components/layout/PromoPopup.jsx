// ---------------------------------------------------------------------------
// PromoPopup.jsx
// Small welcome pop-up that announces free delivery. It appears about a second
// after the first page load and then stays away for the rest of the browser
// session (remembered in sessionStorage). Closes with the X button, "Maybe
// later", the Escape key or a click outside the card. Copy lives in
// data/site.js (`announcement`).
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../../context/ContentContext.jsx';
import { CloseIcon } from '../ui/Icons.jsx';

const SEEN_KEY = 'ha_promo_seen';

// sessionStorage can be blocked (private mode), so every access is wrapped
const alreadySeen = () => {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
};

export default function PromoPopup() {
  // the words (and an on/off switch) are editable in Admin > Site content
  const announcement = useContent('popup');
  // useState: whether the pop-up is visible
  const [open, setOpen] = useState(false);

  // useEffect: show it once after a short delay (unless already seen this session)
  useEffect(() => {
    if (!announcement.enabled || alreadySeen()) return undefined;
    const timer = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(timer);
  }, [announcement.enabled]);

  const close = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      // ignore: the popup simply may show again next visit
    }
  };

  // useEffect: Escape closes the pop-up while it is open
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && close();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open || !announcement.enabled) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center px-4">
      {/* Backdrop */}
      <button aria-label="Close offer" onClick={close} className="absolute inset-0 animate-fade-in bg-black/60" />

      {/* Card */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={announcement.title}
        className="relative w-full max-w-sm animate-fade-up bg-ivory p-8 text-center shadow-soft ring-1 ring-gold/60 sm:p-10"
      >
        <button onClick={close} aria-label="Close" className="absolute right-3 top-3 p-1 text-ink-soft hover:text-maroon">
          <CloseIcon className="h-5 w-5" />
        </button>

        <p className="font-script text-3xl leading-none text-gold sm:text-4xl">{announcement.eyebrow}</p>
        <h2 className="mt-2 text-3xl uppercase tracking-luxe text-maroon sm:text-4xl">{announcement.title}</h2>
        <span className="gold-rule" />
        <p className="mt-4 text-sm leading-relaxed text-ink-soft">{announcement.text}</p>

        <Link
          to={announcement.linkTo}
          onClick={close}
          className="mt-6 inline-block bg-maroon px-8 py-3 text-xs font-medium uppercase tracking-widest text-ivory transition-colors hover:bg-maroon-700"
        >
          {announcement.linkLabel}
        </Link>
        <button onClick={close} className="mt-4 block w-full text-[11px] uppercase tracking-widest text-ink-muted underline hover:text-ink">
          Maybe later
        </button>
      </div>
    </div>
  );
}
