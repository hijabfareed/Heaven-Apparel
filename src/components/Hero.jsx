// Hero: a full-screen photo slideshow, like the campaign banners on big
// Pakistani fashion sites. The header sits on top of it (see Header.jsx).
//
// STATE: `index` is the visible slide. A timer moves it forward every few
// seconds; hovering or focusing the hero pauses it, and so does the
// "reduce motion" setting. Dots and arrows let people pick a slide themselves.
//
// The slides themselves live in data/site.js (heroSlides), so changing a photo
// or a headline never means touching this file.

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { heroSlides } from '../data/site'

const INTERVAL = 6000

// Unsplash serves any width we ask for; the browser picks the right one from srcSet
const photo = (id, w) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`

export default function Hero() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = heroSlides.length

  const go = (i) => setIndex((i + count) % count)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (paused || reduced) return
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL)
    return () => clearTimeout(timer)
  }, [index, paused, count])

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="New collections"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {heroSlides.map((s, i) => (
        <div
          key={s.id}
          className={`hero-slide hero-slide-${s.align} ${i === index ? 'is-active' : ''}`}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${count}: ${s.title}`}
          aria-hidden={i !== index}
        >
          <img
            className="hero-img"
            src={photo(s.photo, 1600)}
            srcSet={[800, 1200, 1600, 2400].map((w) => `${photo(s.photo, w)} ${w}w`).join(', ')}
            sizes="100vw"
            alt={s.alt}
            style={{ objectPosition: s.focus }}
            // All slides load up front (hidden ones too) so each is ready before it fades in
            fetchpriority={i === 0 ? 'high' : 'low'}
          />
          <div className="hero-copy">
            <p className="hero-title">{s.title}</p>
            <p className="hero-sub">{s.sub}</p>
            <Link to={s.to} className="hero-shop" tabIndex={i === index ? 0 : -1}>
              Shop now
            </Link>
          </div>
        </div>
      ))}

      <button type="button" className="hero-arrow hero-prev" onClick={() => go(index - 1)} aria-label="Previous slide">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>
      <button type="button" className="hero-arrow hero-next" onClick={() => go(index + 1)} aria-label="Next slide">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>

      <div className="hero-dots">
        {heroSlides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className={i === index ? 'is-active' : ''}
            onClick={() => go(i)}
            aria-label={`Show slide ${i + 1}: ${s.title}`}
            aria-current={i === index}
          />
        ))}
      </div>
    </section>
  )
}
