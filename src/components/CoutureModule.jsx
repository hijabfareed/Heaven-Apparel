import { Link } from 'react-router-dom'
import { coutureModule, site } from '../data/site'

export default function CoutureModule() {
  return (
    <section className="couture-module" aria-labelledby="couture-heading">
      <div className="couture-media">
        <img
          src={coutureModule.image}
          alt={coutureModule.title}
          className="couture-img"
          loading="lazy"
          decoding="async"
        />
        <div className="couture-overlay" />
      </div>

      <div className="container couture-container">
        <div className="couture-content">
          <span className="couture-eyebrow">Haute Couture Atelier</span>
          <h2 id="couture-heading" className="couture-title">{coutureModule.title}</h2>
          <p className="couture-desc">{coutureModule.description}</p>
          <div className="couture-actions">
            <Link to={coutureModule.to} className="btn-couture-outline">
              {coutureModule.ctaText}
            </Link>
            <a
              href={`https://wa.me/${site.whatsapp}?text=Hello, I would like to book a bridal consultation for Heaven Couture`}
              target="_blank"
              rel="noreferrer"
              className="btn-couture-gold"
            >
              {coutureModule.inquireText}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
