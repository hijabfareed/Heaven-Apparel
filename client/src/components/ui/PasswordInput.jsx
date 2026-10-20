// ---------------------------------------------------------------------------
// PasswordInput.jsx
// Same look as <Input>, but with a "Show / Hide" button so people can check
// what they typed. Used on every password form (change, reset, new admin).
// ---------------------------------------------------------------------------
import { useId, useState } from 'react';

export default function PasswordInput({ label, error, hint, className = '', ...props }) {
  const id = useId();
  // useState: whether the characters are visible
  const [visible, setVisible] = useState(false);

  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-ink-soft">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={Boolean(error)}
          className={`w-full border bg-white py-3 pl-4 pr-16 text-sm text-ink transition-colors focus:border-maroon focus:outline-none ${
            error ? 'border-sale' : 'border-ivory-200'
          }`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] uppercase tracking-widest text-ink-muted hover:text-maroon"
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>
      {error ? (
        <p className="mt-1 text-xs text-sale" role="alert">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>
      )}
    </div>
  );
}
