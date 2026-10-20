// ---------------------------------------------------------------------------
// ScrollButtons.jsx
// Two small floating buttons fixed to the bottom-right corner of EVERY screen:
//   up arrow   -> smooth-scroll to the top   (appears after you scroll down)
//   down arrow -> smooth-scroll to the bottom (hides when you are already there)
// Mounted once in App.jsx, so it works on the storefront, checkout, admin
// pages and everything else.
// ---------------------------------------------------------------------------
import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUpIcon, ArrowDownIcon } from '../ui/Icons.jsx';

// How far from the top / bottom the buttons appear or disappear (pixels)
const SHOW_UP_AFTER = 350;
const HIDE_DOWN_WITHIN = 250;

export default function ScrollButtons() {
  const { pathname } = useLocation();
  // useState: which of the two buttons should currently be visible
  const [canGoUp, setCanGoUp] = useState(false);
  const [canGoDown, setCanGoDown] = useState(false);

  // useCallback: reads the scroll position and decides which buttons to show
  const update = useCallback(() => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    setCanGoUp(y > SHOW_UP_AFTER);
    setCanGoDown(max > 300 && y < max - HIDE_DOWN_WITHIN); // short pages need no "down" button
  }, []);

  // useEffect: update while scrolling and when the window is resized
  useEffect(() => {
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [update]);

  // useEffect: a new page / late-loading content changes the page height, so
  // check again shortly after every navigation and while content is loading
  useEffect(() => {
    const timers = [200, 800, 2000].map((ms) => setTimeout(update, ms));
    return () => timers.forEach(clearTimeout);
  }, [pathname, update]);

  const base =
    'flex h-11 w-11 items-center justify-center rounded-full border border-gold/70 bg-ivory/95 text-maroon shadow-soft backdrop-blur transition-all duration-300 hover:bg-maroon hover:text-ivory sm:h-12 sm:w-12';
  const hidden = 'pointer-events-none translate-y-2 opacity-0';
  const shown = 'translate-y-0 opacity-100';

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-2 sm:bottom-6 sm:right-6">
      <button
        type="button"
        aria-label="Back to top"
        title="Back to top"
        tabIndex={canGoUp ? 0 : -1}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`${base} ${canGoUp ? shown : hidden}`}
      >
        <ArrowUpIcon className="h-5 w-5" />
      </button>
      <button
        type="button"
        aria-label="Scroll to bottom"
        title="Scroll to bottom"
        tabIndex={canGoDown ? 0 : -1}
        onClick={() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' })}
        className={`${base} ${canGoDown ? shown : hidden}`}
      >
        <ArrowDownIcon className="h-5 w-5" />
      </button>
    </div>
  );
}
