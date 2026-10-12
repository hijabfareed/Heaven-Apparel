// ---------------------------------------------------------------------------
// NewsletterSection.jsx
// Email signup band above the footer. Front-end only: it validates the email
// and shows a thank-you (storing subscribers would be a backend feature).
// ---------------------------------------------------------------------------
import { useState } from 'react';
import Container from '../ui/Container.jsx';
import Reveal from '../product/Reveal.jsx';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle'); // idle | done | error

  const onSubmit = (e) => {
    e.preventDefault();
    setState(/^\S+@\S+\.\S+$/.test(email.trim()) ? 'done' : 'error');
  };

  return (
    <Reveal className="bg-gold-50 py-14 sm:py-16">
      <Container className="text-center">
        <h2 className="text-2xl uppercase tracking-luxe sm:text-3xl">Join the Heaven Circle</h2>
        <span className="gold-rule" />
        <p className="mx-auto mt-3 max-w-md text-sm text-ink-soft">
          Be the first to hear about new collections, private sales and styling notes.
        </p>
        {state === 'done' ? (
          <p className="mt-6 text-emerald">Thank you. You are on the list.</p>
        ) : (
          <form onSubmit={onSubmit} noValidate className="mx-auto mt-6 flex max-w-md">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              aria-label="Email address"
              className="min-w-0 flex-1 border border-ivory-200 bg-white px-4 py-3 text-sm focus:border-emerald focus:outline-none"
            />
            <button className="bg-emerald px-6 text-xs font-medium uppercase tracking-widest text-ivory hover:bg-emerald-700">
              Subscribe
            </button>
          </form>
        )}
        {state === 'error' && <p className="mt-2 text-xs text-sale">Please enter a valid email address.</p>}
      </Container>
    </Reveal>
  );
}
