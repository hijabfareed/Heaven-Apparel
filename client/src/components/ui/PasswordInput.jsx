// ---------------------------------------------------------------------------
// PasswordInput.jsx
// Same look as <Input>, but with an eye icon on the right: click it to show the
// password (eye) or hide it again (crossed-out eye) so people can check what
// they typed. Used on every password form (login, sign up, admin screens).
// ---------------------------------------------------------------------------
import { useId, useState } from 'react';
import { EyeIcon, EyeOffIcon } from './Icons.jsx';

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
          className={`w-full border bg-white py-3 pl-4 pr-12 text-sm text-ink transition-colors focus:border-maroon focus:outline-none ${
            error ? 'border-sale' : 'border-ivory-200'
          }`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          title={visible ? 'Hide password' : 'Show password'}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 text-ink-muted transition-colors hover:text-maroon focus:text-maroon focus:outline-none"
        >
          {visible ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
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
