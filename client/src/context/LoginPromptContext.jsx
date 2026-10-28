// ---------------------------------------------------------------------------
// LoginPromptContext.jsx
// A pop-up that asks a guest to create an account or log in. Shops call
// `const { askLogin } = useLoginPrompt()` when a guest tries to save a product
// to the wishlist or add it to the bag. Nothing is saved for guests.
// ---------------------------------------------------------------------------
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Button from '../components/ui/Button.jsx';
import { CloseIcon } from '../components/ui/Icons.jsx';

const LoginPromptContext = createContext(null);

export function LoginPromptProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');

  // Opens the pop-up. `reason` says what the guest tried to do.
  const askLogin = useCallback((text = 'save items and add them to your bag') => {
    setReason(text);
    setOpen(true);
  }, []);

  const close = () => setOpen(false);

  const value = useMemo(() => ({ askLogin }), [askLogin]);

  return (
    <LoginPromptContext.Provider value={value}>
      {children}
      {open && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="login-prompt-title">
          <button className="absolute inset-0 bg-black/50" onClick={close} aria-label="Close" />
          <div className="relative w-full max-w-sm bg-ivory p-7 text-center shadow-soft">
            <button onClick={close} aria-label="Close" className="absolute right-3 top-3 p-1 text-ink-soft hover:text-ink">
              <CloseIcon className="h-5 w-5" />
            </button>
            <p className="font-script text-3xl leading-none text-gold">Welcome</p>
            <h2 id="login-prompt-title" className="mt-2 text-xl uppercase tracking-luxe text-maroon">Log in or create an account</h2>
            <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-ink-soft">
              Please log in or create an account to {reason}.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Button to="/login" variant="primary" fullWidth onClick={close}>Log in</Button>
              <Button to="/signup" variant="outline" fullWidth onClick={close}>Create account</Button>
            </div>
            <button onClick={close} className="mt-4 text-xs uppercase tracking-widest text-ink-muted underline hover:text-ink">
              Maybe later
            </button>
          </div>
        </div>
      )}
    </LoginPromptContext.Provider>
  );
}

// Convenience hook: `const { askLogin } = useLoginPrompt()`
export const useLoginPrompt = () => useContext(LoginPromptContext);
