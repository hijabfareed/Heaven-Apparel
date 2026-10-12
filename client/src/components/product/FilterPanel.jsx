// ---------------------------------------------------------------------------
// FilterPanel.jsx
// Size chips, colour swatches and a price range. It is a "controlled" view:
// it receives the current filter values and calls `onChange(patch)` with only
// what changed. The page (ProductListing) owns the state in the URL.
// ---------------------------------------------------------------------------
import { useEffect, useState } from 'react';
import { COLOR_HEX } from '../../data/constants.js';
import { formatPrice } from '../../utils/format.js';

const FILTER_SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const PRICE_PRESETS = [
  { label: 'Under Rs. 10,000', min: '', max: 10000 },
  { label: 'Rs. 10,000 to 20,000', min: 10000, max: 20000 },
  { label: 'Rs. 20,000 to 50,000', min: 20000, max: 50000 },
  { label: 'Rs. 50,000 to 100,000', min: 50000, max: 100000 },
  { label: 'Above Rs. 100,000', min: 100000, max: '' },
];

// A collapsible-looking titled block
const Group = ({ title, children }) => (
  <div className="border-b border-ivory-200 py-5">
    <h3 className="mb-3 font-sans text-xs font-semibold uppercase tracking-widest">{title}</h3>
    {children}
  </div>
);

export default function FilterPanel({ sizes, colors, minPrice, maxPrice, onChange, onClear, hasFilters }) {
  // useState: the typed (not yet applied) min and max price
  const [min, setMin] = useState(minPrice);
  const [max, setMax] = useState(maxPrice);

  // useEffect: keep the inputs in sync when the URL changes (e.g. "Clear all")
  useEffect(() => {
    setMin(minPrice);
    setMax(maxPrice);
  }, [minPrice, maxPrice]);

  // Add the value to the list if absent, remove it if present
  const toggleIn = (list, value) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  return (
    <div>
      {hasFilters && (
        <button onClick={onClear} className="mb-2 text-xs uppercase tracking-widest text-sale underline">
          Clear all filters
        </button>
      )}

      <Group title="Size">
        <div className="flex flex-wrap gap-2">
          {/* map: one toggle chip per size */}
          {FILTER_SIZES.map((s) => {
            const on = sizes.includes(s);
            return (
              <button
                key={s}
                onClick={() => onChange({ size: toggleIn(sizes, s).join(',') })}
                aria-pressed={on}
                className={`min-w-11 border px-3 py-2 text-xs transition-colors ${
                  on ? 'border-emerald bg-emerald text-ivory' : 'border-ivory-200 bg-white hover:border-emerald'
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Colour">
        <div className="flex flex-wrap gap-2.5">
          {Object.entries(COLOR_HEX).map(([name, hex]) => {
            const on = colors.includes(name);
            return (
              <button
                key={name}
                title={name}
                aria-label={name}
                aria-pressed={on}
                onClick={() => onChange({ color: toggleIn(colors, name).join(',') })}
                className={`h-8 w-8 rounded-full border-2 transition ${on ? 'border-gold ring-2 ring-gold/40' : 'border-ivory-200'}`}
                style={{ backgroundColor: hex }}
              />
            );
          })}
        </div>
      </Group>

      <Group title="Price">
        <div className="flex items-center gap-2">
          <input
            type="number" min="0" inputMode="numeric" placeholder="Min" aria-label="Minimum price"
            value={min} onChange={(e) => setMin(e.target.value)}
            className="w-full border border-ivory-200 bg-white px-3 py-2 text-sm focus:border-emerald focus:outline-none"
          />
          <span className="text-ink-muted">to</span>
          <input
            type="number" min="0" inputMode="numeric" placeholder="Max" aria-label="Maximum price"
            value={max} onChange={(e) => setMax(e.target.value)}
            className="w-full border border-ivory-200 bg-white px-3 py-2 text-sm focus:border-emerald focus:outline-none"
          />
        </div>
        <button
          onClick={() => onChange({ minPrice: min, maxPrice: max })}
          className="mt-2 w-full border border-emerald py-2 text-xs font-medium uppercase tracking-widest text-emerald hover:bg-emerald hover:text-ivory"
        >
          Apply price
        </button>
        <ul className="mt-3 space-y-1.5 text-sm text-ink-soft">
          {PRICE_PRESETS.map((p) => (
            <li key={p.label}>
              <button onClick={() => onChange({ minPrice: String(p.min), maxPrice: String(p.max) })} className="hover:text-gold">
                {p.label}
              </button>
            </li>
          ))}
        </ul>
        {(minPrice || maxPrice) && (
          <p className="mt-3 text-xs text-ink-muted">
            Showing {minPrice ? formatPrice(minPrice) : 'any'} to {maxPrice ? formatPrice(maxPrice) : 'any'}
          </p>
        )}
      </Group>
    </div>
  );
}
