// ---------------------------------------------------------------------------
// NewsletterSection.jsx
// Email signup shown as a floating CARD above the footer: a rounded maroon card
// with the lattice pattern, a thin gold inner frame and a soft shadow. On large
// screens an arch-framed photo sits on the right. Front-end only: it
// validates the email and shows a thank-you (storing subscribers would need a
// backend endpoint).
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { useContent } from '../../context/ContentContext.jsx';
import Container from '../ui/Container.jsx';
import Reveal from '../product/Reveal.jsx';

export default function NewsletterSection() {
  const news = useContent('newsletter'); // words and photo are editable in Admin > Site content
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle'); // idle | done | error

  const onSubmit = (e) => {
    e.preventDefault();
    setState(/^\S+@\S+\.\S+$/.test(email.trim()) ? 'done' : 'error');
  };

  return (
    <Reveal className="py-16 sm:py-24">
      <Container>
        {/* The card */}
        <div className="bg-jaali relative overflow-hidden rounded-3xl text-ivory shadow-soft ring-1 ring-gold/50">
          {/* thin gold frame inside the card */}
          <span className="pointer-events-none absolute inset-3 rounded-[1.25rem] border border-gold-400/40 sm:inset-4" />

          <div className="relative grid items-center lg:grid-cols-[1.25fr_0.75fr]">
            {/* ---------- Text + form ---------- */}
            <div className="px-7 py-12 text-center sm:px-14 sm:py-16 lg:text-left">
              <p className="font-script text-4xl leading-none text-gold-400 sm:text-5xl">{news.script}</p>
              <h2 className="mt-2 text-3xl uppercase tracking-luxe sm:text-4xl">{news.title}</h2>
              <span className="gold-rule lg:!ml-0" />
              <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-ivory/85 sm:text-base lg:mx-0">
                {news.text}
              </p>

              {state === 'done' ? (
                <p className="mt-7 text-lg text-gold-400">{news.thanks}</p>
              ) : (
                <form onSubmit={onSubmit} noValidate className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row lg:mx-0">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={news.placeholder}
                    aria-label="Email address"
                    className="min-w-0 flex-1 rounded-full border border-gold/60 bg-ivory px-6 py-3.5 text-sm text-ink focus:border-gold-400 focus:outline-none"
                  />
                  <button className="rounded-full bg-gold px-8 py-3.5 text-xs font-medium uppercase tracking-widest text-white transition-colors hover:bg-gold-600">
                    {news.buttonLabel}
                  </button>
                </form>
              )}
              {state === 'error' && <p className="mt-3 text-xs text-gold-400">Please enter a valid email address.</p>}
              <p className="mt-4 text-[11px] text-ivory/60">{news.note}</p>
            </div>

            {/* ---------- Arch photo (shown on every screen size) ---------- */}
            <div className="relative self-end">
              <div className="arch mx-auto mt-8 h-[240px] w-[190px] overflow-hidden ring-2 ring-gold/70 sm:mt-10 sm:h-[300px] sm:w-[230px] lg:h-[340px] lg:w-[260px]">
                <img
                  src={news.image}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                  style={{ objectPosition: '50% 20%' }}
                />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Reveal>
  );
}
