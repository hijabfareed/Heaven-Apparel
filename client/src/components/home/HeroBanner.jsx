// ---------------------------------------------------------------------------
// HeroBanner.jsx
// Full-screen photo hero. Four slides appear one after another (cross-fade
// with a slow zoom). Each slide shows a handwritten title, a small caption
// between thin rules and a big "SHOP NOW" link. Auto-advances every 5.5 s,
// pauses while the pointer is over it; dots and arrows give manual control.
// The site header floats transparently on top of it (see Header.jsx).
// ---------------------------------------------------------------------------
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../../context/ContentContext.jsx';
import { ChevronLeft, ChevronRight } from '../ui/Icons.jsx';

const INTERVAL = 5500;

// Where the text block sits (on phones it is always bottom centre)
const ALIGN = {
  left: 'items-end justify-center text-center sm:items-center sm:justify-start sm:text-left',
  right: 'items-end justify-center text-center sm:items-center sm:justify-end sm:text-right',
  center: 'items-end justify-center text-center',
};
// Darkening gradient on the text side so white text stays readable
const SIDE_SHADE = {
  left: 'sm:bg-gradient-to-r sm:from-black/65 sm:via-black/20 sm:to-transparent',
  right: 'sm:bg-gradient-to-l sm:from-black/65 sm:via-black/20 sm:to-transparent',
  center: 'bg-gradient-to-t from-black/75 via-black/25 to-transparent',
};

export default function HeroBanner() {
  // the slides (photos and words) are editable in Admin > Site content
  const { slides, buttonLabel } = useContent('hero');
  // useState: index of the visible slide and whether the pointer is hovering
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const current = count ? index % count : 0; // stays valid if an admin removes slides

  // useCallback: stable "go to slide n" helper (wraps around at both ends)
  const go = useCallback((n) => setIndex((n + count) % count), [count]);

  // useEffect: auto-advance timer. It restarts whenever `index` changes, so
  // clicking a dot gives that slide the full time before moving on.
  useEffect(() => {
    if (paused) return undefined;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL);
    return () => clearTimeout(timer);
  }, [paused, index, count]);

  if (!count) return null;

  return (
    <section
      className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-black"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured collections"
    >
      {/* slides.map: all slides are stacked; only the active one is visible */}
      {slides.map((s, i) => {
        const active = i === current;
        return (
          <div
            key={s.id || i}
            className={`absolute inset-0 transition-opacity duration-[1200ms] ${active ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'}`}
            aria-hidden={!active}
          >
            <img
              src={s.image}
              alt={`${s.script} ${s.caption}`}
              className={`h-full w-full object-cover ${active ? 'animate-ken-burns' : ''}`}
              style={{ objectPosition: s.position }}
              loading={i === 0 ? 'eager' : 'lazy'}
            />
            {/* Shading: bottom (phones + readability) and the text side (desktop) */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-black/30" />
            <div className={`absolute inset-0 ${SIDE_SHADE[s.align] || SIDE_SHADE.left}`} />

            {/* key={index} restarts the entrance animation each time the slide appears */}
            <div className={`absolute inset-0 flex px-[7vw] pb-24 pt-28 ${ALIGN[s.align] || ALIGN.left}`}>
              {active && (
                <div key={index} className="max-w-xl animate-fade-up text-white">
                  <p className="whitespace-nowrap font-script text-6xl leading-[0.9] drop-shadow-lg sm:text-7xl lg:text-8xl">{s.script}</p>
                  <div className="mt-3 flex items-center gap-3 sm:mt-4">
                    <span className="h-px flex-1 bg-white/70" />
                    <span className="font-logo text-[11px] uppercase tracking-[0.3em] sm:text-sm">{s.caption}</span>
                    <span className="h-px flex-1 bg-white/70" />
                  </div>
                  <Link
                    to={s.to}
                    tabIndex={active ? 0 : -1}
                    className="mt-3 block whitespace-nowrap font-hero text-5xl uppercase leading-none tracking-[0.03em] transition-colors hover:text-gold-400 sm:mt-4 sm:text-6xl lg:text-7xl"
                  >
                    {buttonLabel}
                  </Link>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Arrows (desktop) */}
      <button
        onClick={() => go(index - 1)}
        aria-label="Previous slide"
        className="absolute left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 text-white transition hover:bg-white/15 md:flex"
      >
        <ChevronLeft />
      </button>
      <button
        onClick={() => go(index + 1)}
        aria-label="Next slide"
        className="absolute right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 text-white transition hover:bg-white/15 md:flex"
      >
        <ChevronRight />
      </button>

      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        {slides.map((s, i) => (
          <button
            key={s.id || i}
            onClick={() => go(i)}
            aria-label={`Show slide ${i + 1}`}
            aria-current={i === current}
            className={`h-1.5 rounded-full transition-all ${i === current ? 'w-9 bg-white' : 'w-3 bg-white/50 hover:bg-white/80'}`}
          />
        ))}
      </div>
    </section>
  );
}
