import { Link } from 'react-router-dom'
import { spottedItems } from '../data/site'

export default function SpottedModule() {
  return (
    <section className="section spotted-module" aria-labelledby="spotted-heading">
      <div className="container">
        <div className="module-header">
          <h2 id="spotted-heading" className="module-title">HEAVEN SPOTTED</h2>
          <p className="module-subtitle">Style icons and runway muses in our signature couture creations</p>
        </div>

        <div className="spotted-grid">
          {spottedItems.map((item) => (
            <article key={item.id} className="spotted-card">
              <Link to={item.to} className="spotted-media-link" aria-label={`View ${item.name}`}>
                <div className="spotted-media">
                  <img src={item.image} alt={item.name} loading="lazy" decoding="async" />
                  <span className="spotted-badge">As Seen On</span>
                </div>
              </Link>
              <div className="spotted-body">
                <span className="spotted-cat">{item.category}</span>
                <h3 className="spotted-title">
                  <Link to={item.to}>{item.name}</Link>
                </h3>
                <p className="spotted-price">{item.price}</p>
                <Link to={item.to} className="spotted-shop-link">
                  Shop This Look &rarr;
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
