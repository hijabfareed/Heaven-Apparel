// ---------------------------------------------------------------------------
// PhoneInput.jsx
// Pakistani mobile number field: a fixed "+92" prefix with the Pakistan flag,
// and the user types the 10 digits after it (e.g. 300 1234567).
// Only digits are kept, and a leading 0 is dropped (the +92 already covers it).
// ---------------------------------------------------------------------------
import { forwardRef, useId } from 'react';

// Pakistan flag: green field, white hoist stripe, white crescent and star
const PakistanFlag = (props) => (
  <svg viewBox="0 0 30 20" aria-hidden="true" {...props}>
    <rect width="30" height="20" fill="#01411C" />
    <rect width="7.5" height="20" fill="#FFFFFF" />
    <circle cx="14.8" cy="10" r="4.4" fill="#FFFFFF" />
    <circle cx="15.8" cy="10" r="3.6" fill="#01411C" />
    <polygon
      fill="#FFFFFF"
      points="20.5,8.4 20.88,9.47 21.02,9.51 21.12,10.2 21.44,11.29 20.5,10.65 19.56,11.29 19.88,10.2 18.98,9.51 20.12,9.47"
    />
  </svg>
);

const PhoneInput = forwardRef(function PhoneInput({ label, error, name, value, onChange, placeholder, className = '' }, ref) {
  const id = useId();

  // Hand the parent only the digits after +92 (no spaces, no leading 0)
  const handleChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').replace(/^0/, '');
    onChange({ target: { name, value: digits } });
  };

  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-ink-soft">
          {label}
        </label>
      )}
      <div
        className={[
          'flex items-stretch border bg-white transition-colors focus-within:border-maroon',
          error ? 'border-sale' : 'border-ivory-200',
        ].join(' ')}
      >
        <span className="flex shrink-0 items-center gap-2 border-r border-ivory-200 px-3 text-sm text-ink" aria-hidden="true">
          <PakistanFlag className="h-4 w-6 shrink-0 rounded-[2px] ring-1 ring-ivory-200" />
          +92
        </span>
        <input
          id={id}
          ref={ref}
          type="tel"
          name={name}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          inputMode="numeric"
          autoComplete="tel-national"
          aria-invalid={Boolean(error)}
          className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
        />
      </div>
      {error && <p className="mt-1 text-xs text-sale" role="alert">{error}</p>}
    </div>
  );
});

export default PhoneInput;
