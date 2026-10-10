// Home page: composes the sections. Each section is its own component,
// so this file reads like an outline of the page.

import Hero from '../components/Hero'
import BoltHero from '../components/BoltHero'
import FabricGuide from '../components/FabricGuide'
import SaleTags from '../components/SaleTags'
import NewInTabs from '../components/NewInTabs'
import { shipping, site } from '../data/site'
import { rs } from '../utils/format'

// Words that scroll across the band under the hero
const marqueeWords = ['Unstitched', 'Ready to wear', 'Formal', 'Shawls', 'Pashmina', 'Karandi', 'Khaddar', 'Linen']

export default function Home() {
  return (
    <>
      <Hero />

      {/* The list is printed twice so the scroll can loop without a gap */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...marqueeWords, ...marqueeWords].map((w, i) => (
            <span key={i}>{w}</span>
          ))}
        </div>
      </div>

      <section className="section collections" aria-labelledby="collections-title">
        <div className="container section-intro">
          <p className="eyebrow">The collections</p>
          <h2 id="collections-title">Shop by collection</h2>
        </div>
        <BoltHero />
      </section>

      <NewInTabs />
      <FabricGuide />
      <SaleTags />

      <section className="section promises" aria-label="How ordering works">
        <div className="container promises-grid">
          <div>
            <span className="promise-num">01</span>
            <h2>Free delivery above {rs(shipping.freeOver)}</h2>
            <p>Below that, delivery is {rs(shipping.fee)}. Orders ship from one warehouse and arrive anywhere in Pakistan.</p>
          </div>
          <div>
            <span className="promise-num">02</span>
            <h2>Pay when it arrives</h2>
            <p>Cash on delivery on every order. Check the parcel at the door before you pay.</p>
          </div>
          <div>
            <span className="promise-num">03</span>
            <h2>Ask before you order</h2>
            <p>
              Unsure about a colour or a fabric? Message us on WhatsApp at{' '}
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">
                {site.whatsappDisplay}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
