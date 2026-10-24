// ---------------------------------------------------------------------------
// ToastContext.jsx
// Small pop-up messages in the bottom corner ("Added to your bag", "Order
// placed"...). Any component calls `const { show } = useToast()` and then
// show('Message') or show('Message', 'error'). Each toast hides itself after
// a few seconds and can be closed by hand.
// ---------------------------------------------------------------------------
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const ToastContext = createContext(null);
const DURATION_MS = 3500;

const TONE_CLASSES = {
  success: 'border-gold/60',
  error: 'border-sale',
  info: 'border-ivory-200',
};

export function ToastProvider({ children }) {
  // useState: the toasts on screen, newest last
  const [toasts, setToasts] = useState([]);
  // useRef: counter so every toast has its own id
  const nextId = useRef(1);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (message, tone = 'success') => {
      const id = nextId.current;
      nextId.current += 1;
      setToasts((list) => [...list.slice(-2), { id, message, tone }]); // keep at most three
      setTimeout(() => dismiss(id), DURATION_MS);
    },
    [dismiss]
  );

  // useMemo: the value only changes when the list of toasts changes
  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* aria-live: screen readers announce each new message */}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.tone === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto flex max-w-sm items-start gap-3 border bg-white px-4 py-3 text-sm text-ink shadow-lg ${TONE_CLASSES[t.tone] || TONE_CLASSES.info}`}
          >
            <span className="flex-1">{t.message}</span>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Close message"
              className="text-ink-muted hover:text-ink"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// Convenience hook: `const { show } = useToast()`
export const useToast = () => useContext(ToastContext);
