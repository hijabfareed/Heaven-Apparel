// ---------------------------------------------------------------------------
// ScrollButtons.jsx
// ONE floating arrow fixed to the bottom-right corner of EVERY screen that
// works like scrolling with the keyboard:
//   down arrow -> each click scrolls the page down by one screen (smooth)
//   up arrow   -> shown once you reach the very bottom; one click returns to the top
// The arrow gently floats up and down so it is easy to spot. It hides on pages
// that are too short to scroll. Mounted once in App.jsx, so it works on the
// storefront, checkout, admin pages and everything else.
// ---------------------------------------------------------------------------
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUpIcon, ArrowDownIcon } from '../ui/Icons.jsx';

// Share of the visible screen height that one click scrolls
const STEP = 0.85;
// Within this many pixels of the end of the page we count as "at the bottom"
const BOTTOM_ZONE = 120;
// Pages shorter than this (beyond one screen) get no arrow at all
const MIN_SCROLLABLE = 200;

export default function ScrollButtons() {
  const { pathname } = useLocation();
  // useState: is there anything to scroll, and are we at the bottom (arrow flips up)
  const [scrollable, setScrollable] = useState(false);
  const [atBottom, setAtBottom] = useState(false);
  // useRef: where the current smooth scroll is heading, so quick repeated clicks add up
  const target = useRef(null);
  const resetTimer = useRef(null);

  // useCallback: reads the scroll position and decides how the arrow should look
  const update = useCallback(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    setScrollable(max > MIN_SCROLLABLE);
    setAtBottom(max > MIN_SCROLLABLE && window.scrollY >= max - BOTTOM_ZONE);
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
    target.current = null;
    const timers = [200, 800, 2000].map((ms) => setTimeout(update, ms));
    return () => timers.forEach(clearTimeout);
  }, [pathname, update]);

  // useEffect: clear the pending reset timer when the component goes away
  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const onClick = () => {
    clearTimeout(resetTimer.current);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    // decide from the real scroll position, not from state that may be a moment old
    if (window.scrollY >= max - BOTTOM_ZONE) {
      target.current = null;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    // keep adding to the previous destination while a smooth scroll is still running
    const from = target.current ?? window.scrollY;
    const next = Math.min(from + Math.round(window.innerHeight * STEP), max);
    target.current = next;
    window.scrollTo({ top: next, behavior: 'smooth' });
    // after the scroll has settled, go back to using the real position
    resetTimer.current = setTimeout(() => { target.current = null; }, 900);
  };

  const label = atBottom ? 'Back to top' : 'Scroll down';

  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6">
      <button
        type="button"
        aria-label={label}
        title={label}
        tabIndex={scrollable ? 0 : -1}
        onClick={onClick}
        className={`flex h-11 w-11 items-center justify-center rounded-full border border-gold/70 bg-ivory/95 text-maroon shadow-soft backdrop-blur transition-all duration-300 hover:bg-maroon hover:text-ivory sm:h-12 sm:w-12 ${
          scrollable ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
        }`}
      >
        {/* the arrow itself floats up and down (see .arrow-float in index.css) */}
        <span className="arrow-float flex">
          {atBottom ? <ArrowUpIcon className="h-5 w-5" /> : <ArrowDownIcon className="h-5 w-5" />}
        </span>
      </button>
    </div>
  );
}
