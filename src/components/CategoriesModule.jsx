import { Link } from 'react-router-dom'
import { categoryModules } from '../data/site'

export default function CategoriesModule() {
  return (
    <section className="section categories-module" aria-labelledby="categories-heading">
      <div className="container">
        <div className="module-header">
          <h2 id="categories-heading" className="module-title">CATEGORIES</h2>
          <p className="module-subtitle">Explore our signature seasonal edits &amp; bespoke craftsmanship</p>
        </div>

        <div className="categories-grid" role="list">
          {categoryModules.map((cat) => (
            <div key={cat.id} className="cat-tile" role="listitem">
              <Link to={cat.to} className="cat-tile-link" aria-label={`Shop ${cat.title}`}>
                <div className="cat-tile-media">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    className="cat-tile-img"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="cat-tile-overlay" />
                </div>
                <div className="cat-tile-content">
                  <h3 className="cat-tile-title">{cat.title}</h3>
                  <span className="cat-tile-btn">
                    <span>{cat.btnText || 'View All'}</span>
                    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                      <path d="M5 12h14M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
