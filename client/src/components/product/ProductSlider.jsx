// ---------------------------------------------------------------------------
// ProductSlider.jsx
// Horizontal, swipeable row of product cards with prev/next arrows. Keeps the
// mobile layout compact (one row instead of a long grid). Shows skeleton
// cards while loading and a message when empty.
// ---------------------------------------------------------------------------
import { useRef } from 'react';
import ProductCard from './ProductCard.jsx';
import { ProductCardSkeleton } from '../ui/Skeleton.jsx';
import { ChevronLeft, ChevronRight } from '../ui/Icons.jsx';

// Width of each slide at different screen sizes
// `flex` lets the card inside stretch to the full height of the row
const SLIDE = 'flex w-[62%] shrink-0 sm:w-[36%] md:w-[28%] lg:w-[23.5%]';

// `slideClass` lets a section choose how many cards are visible (default: 4 on desktop)
export default function ProductSlider({ products, loading = false, error = '', emptyText = 'No products yet.', slideClass = SLIDE }) {
  // useRef: the scrolling container, so the arrow buttons can scroll it
  const trackRef = useRef(null);

  // Scroll by about one visible width
  const scrollByPage = (dir) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  if (error) return <p className="py-10 text-center text-sm text-sale">{error}</p>;
  if (!loading && !products?.length) return <p className="py-10 text-center text-sm text-ink-soft">{emptyText}</p>;

  return (
    <div className="relative">
      <div ref={trackRef} className="slider">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={slideClass}><ProductCardSkeleton /></div>
            ))
          : products.map((p) => (
              <div key={p._id} className={slideClass}><ProductCard product={p} /></div>
            ))}
      </div>

      {/* Arrows are hidden on touch screens where swiping is natural */}
      <button
        onClick={() => scrollByPage(-1)}
        aria-label="Previous"
        className="absolute -left-3 top-1/3 hidden h-10 w-10 items-center justify-center rounded-full bg-white shadow-soft hover:text-gold lg:flex"
      >
        <ChevronLeft />
      </button>
      <button
        onClick={() => scrollByPage(1)}
        aria-label="Next"
        className="absolute -right-3 top-1/3 hidden h-10 w-10 items-center justify-center rounded-full bg-white shadow-soft hover:text-gold lg:flex"
      >
        <ChevronRight />
      </button>
    </div>
  );
}
