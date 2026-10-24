// ---------------------------------------------------------------------------
// Stars.jsx
// Five-star rating. Shows a fractional average (e.g. 4.3 fills 4 stars and a
// part of the 5th). With onChange it becomes a clickable picker.
// ---------------------------------------------------------------------------
const STAR_PATH =
  'M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6-4.8-4.6 6.6-.9z';

export default function Stars({ value = 0, size = 'h-4 w-4', onChange, label = 'Rating' }) {
  const stars = [1, 2, 3, 4, 5];

  // A picker: each star is a button
  if (onChange) {
    return (
      <div role="radiogroup" aria-label={label} className="flex gap-1">
        {stars.map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onClick={() => onChange(n)}
            className={`${size} ${n <= value ? 'text-gold-400' : 'text-ivory-200'} transition-colors hover:text-gold-400`}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full"><path d={STAR_PATH} /></svg>
          </button>
        ))}
      </div>
    );
  }

  // Display only: each star is filled by its share of the value
  return (
    <div role="img" aria-label={`${value.toFixed(1)} out of 5 stars`} className="flex gap-0.5">
      {stars.map((n) => {
        const fill = Math.max(0, Math.min(1, value - (n - 1))) * 100;
        return (
          <span key={n} className={`${size} relative inline-block text-ivory-200`}>
            <svg viewBox="0 0 24 24" className="h-full w-full" fill="currentColor"><path d={STAR_PATH} /></svg>
            {/* gold star on top, cut off on the right by the fill share */}
            <svg
              viewBox="0 0 24 24"
              className="absolute inset-0 h-full w-full text-gold-400"
              fill="currentColor"
              style={{ clipPath: `inset(0 ${100 - fill}% 0 0)` }}
            >
              <path d={STAR_PATH} />
            </svg>
          </span>
        );
      })}
    </div>
  );
}
