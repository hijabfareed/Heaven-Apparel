// ---------------------------------------------------------------------------
// HeroBanner.jsx
// Full-width banner slideshow. One slide per seasonal collection; the whole
// slide is clickable and links to that collection. Auto-advances every 6 s
// and pauses while the pointer is over it. Dots allow manual control.
// A thin gold frame and a maroon-tinted gradient give it a couture feel.
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collections } from '../../data/collections.js';
import Button from '../ui/Button.jsx';

export default function HeroBanner() {
  // useState: index of the visible slide, and whether the pointer is hovering
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // useEffect: a timer that moves to the next slide; recreated when state changes
  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % collections.length), 6000);
    return () => clearInterval(timer);
  }, [paused]);

  return (
    <section
      className="relative h-[70vh] min-h-[460px] w-full overflow-hidden bg-maroon-700 sm:h-[80vh] sm:max-h-[800px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Featured collections"
    >
      {/* collections.map: one stacked slide per collection, only one is visible */}
      {collections.map((c, i) => (
        <div
          key={c.slug}
          className={`absolute inset-0 transition-opacity duration-1000 ${i === index ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
          aria-hidden={i !== index}
        >
          <Link to={`/collection/${c.slug}`} tabIndex={i === index ? 0 : -1} aria-label={`Shop ${c.name}`}>
            <img
              src={c.image}
              alt={c.name}
              className="h-full w-full object-cover"
              style={{ objectPosition: c.imagePosition }}
              loading={i === 0 ? 'eager' : 'lazy'}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-maroon-700/85 via-maroon-700/20 to-black/25" />
          </Link>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 px-6 pb-20 text-center text-white sm:pb-24">
            <p className="font-script text-3xl leading-none text-gold-400 sm:text-5xl">New Collection</p>
            <h2 className="mt-3 font-serif text-4xl font-medium uppercase tracking-luxe sm:text-7xl">{c.name}</h2>
            <p className="mx-auto mt-4 max-w-md text-sm text-white/90 sm:text-base">{c.tagline}</p>
            <div className="pointer-events-auto mt-7">
              <Button to={`/collection/${c.slug}`} variant="light" size="lg">Shop Now</Button>
            </div>
          </div>
        </div>
      ))}

      {/* Thin gold frame (desktop only) */}
      <div className="pointer-events-none absolute inset-4 hidden border border-gold-400/50 sm:block" />

      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
        {collections.map((c, i) => (
          <button
            key={c.slug}
            onClick={() => setIndex(i)}
            aria-label={`Show ${c.name}`}
            className={`h-1.5 rounded-full transition-all ${i === index ? 'w-8 bg-gold' : 'w-3 bg-white/60'}`}
          />
        ))}
      </div>
    </section>
  );
}
