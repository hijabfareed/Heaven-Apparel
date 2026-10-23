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
            src={s.image}
            alt={s.alt}
            style={{ objectPosition: s.focus }}
            fetchpriority={i === 0 ? 'high' : 'low'}
          />
          <div className="hero-copy">
            {s.eyebrow && <span className="hero-eyebrow">{s.eyebrow}</span>}
            <h1 className="hero-title">{s.title}</h1>
            <p className="hero-sub">{s.sub}</p>
            <div className="hero-actions">
              <Link to={s.to} className="hero-btn" tabIndex={i === index ? 0 : -1}>
                <span>{s.cta || 'Shop Now'}</span>
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      ))}

      <button type="button" className="hero-arrow hero-prev" onClick={() => go(index - 1)} aria-label="Previous slide">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M15 19l-7-7 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <button type="button" className="hero-arrow hero-next" onClick={() => go(index + 1)} aria-label="Next slide">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div className="hero-controls">
        <div className="hero-counter" aria-hidden="true">
          <span className="current">{String(index + 1).padStart(2, '0')}</span>
          <span className="divider">/</span>
          <span className="total">{String(count).padStart(2, '0')}</span>
        </div>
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
      </div>
    </section>
  )
}
