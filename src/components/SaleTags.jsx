// SaleTags: the discount levels drawn as hanging price tags.
// The counts are COMPUTED from product data, so they stay correct when you
// add or change products. Nothing is typed by hand.

import { Link } from 'react-router-dom'
import { products } from '../data/products'

export default function SaleTags() {
  // Collect each distinct discount level, highest first
  const levels = [...new Set(products.filter((p) => p.off > 0).map((p) => p.off))].sort((a, b) => b - a)

  return (
    <section className="section sale" aria-labelledby="sale-title">
      <div className="container">
        <h2 id="sale-title">Sale, by how much you save</h2>
        <ul className="tags-row">
          {levels.map((off, i) => {
            const count = products.filter((p) => p.off === off).length
            return (
              <li key={off} style={{ '--tilt': `${(i % 2 ? 1 : -1) * (1.5 + (i % 3))}deg` }}>
                <Link to={`/shop?sale=1&off=${off}`} className="pricetag">
                  <span className="pricetag-off">{off}% off</span>
                  <span className="pricetag-count">
                    {count} {count === 1 ? 'piece' : 'pieces'}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
