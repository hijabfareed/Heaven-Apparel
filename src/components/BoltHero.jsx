// BoltHero: the signature element of the home page.
// Five bolts of cloth stand side by side. Hover or focus one and it unrolls
// (grows wider) to show the collection name and a link. Like a fabric shop wall.
//
// STATE: `active` holds the index of the open bolt. Hover, keyboard focus and
// touch all just call setActive(i). CSS does the actual growing with flex-grow.
//
// TOUCH NOTE: phones have no hover. The first tap on a closed bolt opens it
// (we cancel the navigation), the second tap on the open bolt follows the link.

import { useState } from 'react'
import { Link } from 'react-router-dom'
import FabricSwatch from './FabricSwatch'
import { bolts } from '../data/site'

export default function BoltHero() {
  const [active, setActive] = useState(0)

  return (
    <div className="bolts" role="list">
      {bolts.map((bolt, i) => (
        <Link
          key={bolt.id}
          to={bolt.to}
          role="listitem"
          className={`bolt ${active === i ? 'is-active' : ''}`}
          style={{ '--i': i }} // CSS reads --i to stagger the unroll animation
          onMouseEnter={() => setActive(i)}
          onFocus={() => setActive(i)}
          onClick={(e) => {
            if (active !== i) {
              e.preventDefault() // first tap only opens the bolt
              setActive(i)
            }
          }}
          aria-label={`${bolt.title}: ${bolt.line}`}
        >
          <FabricSwatch product={bolt.swatch} variant="cloth" />
          <span className="bolt-label">
            <span className="bolt-title">{bolt.title}</span>
            <span className="bolt-line">{bolt.line}</span>
            <span className="bolt-cta">Shop {bolt.title.toLowerCase()}</span>
          </span>
        </Link>
      ))}
    </div>
  )
}
