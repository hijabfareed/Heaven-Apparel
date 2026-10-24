// ---------------------------------------------------------------------------
// useReveal.js
// Fade-in-on-scroll. Attach the returned ref to an element that has the
// `reveal` class; when it enters the viewport we add `is-visible`.
// ---------------------------------------------------------------------------
import { useEffect, useRef } from 'react';

export default function useReveal() {
  // useRef: holds the DOM element without causing re-renders
  const ref = useRef(null);

  // useEffect: sets up an IntersectionObserver once, and removes it on unmount
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) {
      el?.classList.add('is-visible');
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-visible');
          observer.disconnect(); // animate only once
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return ref;
}
