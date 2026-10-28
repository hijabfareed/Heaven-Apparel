// ---------------------------------------------------------------------------
// GoogleSignInButton.jsx
// Shows Google's official "Continue with Google" button. Google gives the
// browser an ID token; we pass it to onCredential and the server checks it.
// Needs VITE_GOOGLE_CLIENT_ID at build time. Without it, the button is not shown.
// ---------------------------------------------------------------------------
import { useEffect, useRef } from 'react';

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

// Loads Google's script once, however many buttons are on the page
let scriptPromise = null;
const loadGoogleScript = () => {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SCRIPT_SRC;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => {
        scriptPromise = null; // allow a retry later
        reject(new Error('Could not load Google sign-in'));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
};

export default function GoogleSignInButton({ onCredential, onError }) {
  const container = useRef(null);
  // useRef: keep the latest callbacks without re-drawing Google's button on every render
  const handlers = useRef({ onCredential, onError });
  handlers.current = { onCredential, onError };

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !container.current) return undefined;
    let cancelled = false;

    loadGoogleScript()
      .then(() => {
        if (cancelled || !container.current) return;
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => handlers.current.onCredential(response.credential),
        });
        window.google.accounts.id.renderButton(container.current, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          logo_alignment: 'left',
          width: container.current.offsetWidth,
        });
      })
      .catch(() => handlers.current.onError?.('Could not load Google sign-in. Please try again.'));

    return () => {
      cancelled = true;
    };
  }, []);

  return <div ref={container} className="flex justify-center" />;
}
