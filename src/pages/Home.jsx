import Hero from '../components/Hero'
import CategoriesModule from '../components/CategoriesModule'
import CoutureModule from '../components/CoutureModule'
import SpottedModule from '../components/SpottedModule'
import BrandStoryModule from '../components/BrandStoryModule'
import NewInTabs from '../components/NewInTabs'
import { shipping, site } from '../data/site'

const marqueeWords = [
  'HAUTE COUTURE',
  'LUXURY PRET',
  'HAND EMBELLISHED',
  'FESTIVE LAWN',
  'PURE VELVET & CHIFFON',
  'PASHMINA SHAWLS',
  'ZARDOZI ARTISANSHIP',
  'MADE IN PAKISTAN',
]

export default function Home() {
  return (
    <div className="home-page">
      {/* 1. Main Hero Campaign Slider */}
      <Hero />

      {/* 2. Nationwide Delivery & Service Perks Bar */}
      <section className="features-strip" aria-label="Heaven Apparel Services">
        <div className="container features-grid">
          <div className="feature-item">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8zM5.5 18.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18.5 18.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <h3>Flat Shipping Rs. {shipping.fee}</h3>
              <p>Express tracked dispatch across all of Pakistan</p>
            </div>
          </div>
          <div className="feature-item">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <rect x="2" y="5" width="20" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="M2 10h20M7 15h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <div>
              <h3>Cash On Delivery</h3>
              <p>Check parcel at your doorstep before payment</p>
            </div>
          </div>
          <div className="feature-item">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <h3>100% Original Fabrics</h3>
              <p>Finest pure raw silk, organza, lawn & chiffon</p>
            </div>
          </div>
          <div className="feature-item">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <h3>WhatsApp Concierge</h3>
              <p>Direct personal styling & size consultation</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. NEW ARRIVALS Collection Module */}
      <NewInTabs />

      {/* 4. CATEGORIES Visual Collection Module */}
      <CategoriesModule />

      {/* 5. HEAVEN COUTURE Full-Width Banner Module */}
      <CoutureModule />

      {/* 6. Marquee Ticker */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...marqueeWords, ...marqueeWords].map((w, i) => (
            <span key={i}>
              <span className="marquee-dot">&bull;</span> {w}
            </span>
          ))}
        </div>
      </div>

      {/* 7. HEAVEN SPOTTED Lookbook Module */}
      <SpottedModule />

      {/* 8. ABOUT THE BRAND Description & Heritage Module */}
      <BrandStoryModule />
    </div>
  )
}
