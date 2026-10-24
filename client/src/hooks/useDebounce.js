// ---------------------------------------------------------------------------
// useDebounce.js
// Returns `value` only after it stopped changing for `delay` ms. Used by the
// search box so we do not call the API on every single keystroke.
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';

export default function useDebounce(value, delay = 300) {
  // useState: the delayed copy of the value
  const [debounced, setDebounced] = useState(value);

  // useEffect: restart the timer whenever the value changes; cleanup cancels
  // the previous timer so only the last keystroke wins
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
