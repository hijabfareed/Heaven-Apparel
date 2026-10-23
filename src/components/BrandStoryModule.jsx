import { Link } from 'react-router-dom'
import { site } from '../data/site'

export default function BrandStoryModule() {
  return (
    <section className="section brand-story-module" aria-labelledby="brand-story-heading">
      <div className="container">
        <div className="brand-story-wrapper">
          <div className="brand-story-intro">
            <span className="brand-story-eyebrow">The Fashion House</span>
            <h2 id="brand-story-heading" className="brand-story-title">ABOUT THE BRAND</h2>
            <div className="brand-story-rule" />
            <p className="brand-story-lead">
              {site.description}
            </p>
            <p className="brand-story-sub">
              Rooted in the rich sartorial traditions of Pakistan, Heaven Apparel redefines royal couture for the modern era. Every garment tells a timeless story of intricate tilla, resham, dabka, and pearl embellishments, bringing forth unmatched elegance for your most cherished occasions.
            </p>
            <div className="brand-story-actions">
              <Link to="/shop" className="btn btn-primary">
                Explore The Collections
              </Link>
              <Link to="/contact" className="btn btn-outline">
                Visit Our Boutique
              </Link>
            </div>
          </div>

          <div className="brand-story-pillars">
            <div className="pillar-item">
              <div className="pillar-num">01</div>
              <h3 className="pillar-title">Authentic Handcraft</h3>
              <p className="pillar-desc">
                Hand-laid zardozi, vasli, and fine needlework created by master Pakistani artisans.
              </p>
            </div>
            <div className="pillar-item">
              <div className="pillar-num">02</div>
              <h3 className="pillar-title">Pure Luxury Cloth</h3>
              <p className="pillar-desc">
                Finest pure raw silks, airy organzas, French chiffons, and breathable luxury lawn.
              </p>
            </div>
            <div className="pillar-item">
              <div className="pillar-num">03</div>
              <h3 className="pillar-title">Nationwide COD</h3>
              <p className="pillar-desc">
                Cash on delivery across all cities in Pakistan. Open and verify parcel at door.
              </p>
            </div>
            <div className="pillar-item">
              <div className="pillar-num">04</div>
              <h3 className="pillar-title">Styling Concierge</h3>
              <p className="pillar-desc">
                Dedicated WhatsApp consultations for custom measurements and bridal appointments.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
