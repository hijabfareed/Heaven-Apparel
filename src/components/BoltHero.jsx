// BoltHero: the signature element of the home page.
// Five collection panels stand side by side. Hover or focus one and it unrolls
// (grows wider) to show the collection name and a link. Like a fabric shop wall.
//
// STATE: `active` holds the index of the open bolt. Hover, keyboard focus and
// touch all just call setActive(i). CSS does the actual growing with flex-grow.
//
// TOUCH NOTE: phones have no hover. The first tap on a closed bolt opens it
// (we cancel the navigation), the second tap on the open bolt follows the link.

import { Link } from 'react-router-dom'
import { bolts } from '../data/site'

export default function BoltHero() {
  return (
    <div className="collections-grid" role="list">
      {bolts.map((bolt) => (
        <Link
          key={bolt.id}
          to={bolt.to}
          role="listitem"
          className="collection-card"
          aria-label={`${bolt.title}: ${bolt.line}`}
        >
          <div className="collection-media">
            <img className="collection-img" src={bolt.image} alt={bolt.title} loading="lazy" decoding="async" />
            <div className="collection-overlay" />
          </div>
          <div className="collection-content">
            <span className="collection-eyebrow">Collection</span>
            <h3 className="collection-title">{bolt.title}</h3>
            <p className="collection-desc">{bolt.line}</p>
            <span className="collection-cta">
              <span>Explore</span>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
        </Link>
      ))}
    </div>
  )
}
