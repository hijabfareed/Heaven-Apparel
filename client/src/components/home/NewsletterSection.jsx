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
    <Reveal className="bg-jaali py-16 text-ivory sm:py-20">
      <Container className="text-center">
        <p className="font-script text-3xl leading-none text-gold-400 sm:text-4xl">Stay in touch</p>
        <h2 className="mt-1 text-2xl uppercase tracking-luxe sm:text-4xl">Join the Heaven Circle</h2>
        <span className="gold-rule" />
        <p className="mx-auto mt-4 max-w-md text-sm text-ivory/85">
          Be the first to hear about new collections, private sales and styling notes.
        </p>
        {state === 'done' ? (
          <p className="mt-6 text-gold-400">Thank you. You are on the list.</p>
        ) : (
          <form onSubmit={onSubmit} noValidate className="mx-auto mt-6 flex max-w-md">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              aria-label="Email address"
              className="min-w-0 flex-1 border border-gold/60 bg-ivory px-4 py-3 text-sm text-ink focus:border-gold-400 focus:outline-none"
            />
            <button className="bg-gold px-6 text-xs font-medium uppercase tracking-widest text-white hover:bg-gold-600">
              Subscribe
            </button>
          </form>
        )}
        {state === 'error' && <p className="mt-2 text-xs text-gold-400">Please enter a valid email address.</p>}
      </Container>
    </Reveal>
  );
}
