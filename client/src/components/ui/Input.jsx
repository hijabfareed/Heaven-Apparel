// ---------------------------------------------------------------------------
// Input.jsx
// Labelled text input with an inline error message. Used by every form
// (login, signup, checkout, admin). `forwardRef` lets a parent focus it.
// ---------------------------------------------------------------------------
import { forwardRef, useId } from 'react';

const Input = forwardRef(function Input({ label, error, hint, className = '', ...props }, ref) {
  // useId: generates a unique id so the <label> is tied to its <input>
  const id = useId();
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-ink-soft">
          {label}
        </label>
      )}
      <input
        id={id}
        ref={ref}
        aria-invalid={Boolean(error)}
        className={[
          'w-full border bg-white px-4 py-3 text-sm text-ink placeholder:text-ink-muted',
          'transition-colors focus:border-maroon focus:outline-none',
          error ? 'border-sale' : 'border-ivory-200',
        ].join(' ')}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs text-sale" role="alert">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>
      )}
    </div>
  );
});

export default Input;
