// Home page: composes the sections. Each section is its own component,
// so this file reads like an outline of the page.

import BoltHero from '../components/BoltHero'
import FabricGuide from '../components/FabricGuide'
import SaleTags from '../components/SaleTags'
import NewInTabs from '../components/NewInTabs'
import { shipping, site } from '../data/site'
import { rs } from '../utils/format'

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-text">
          <h1>Winter cloth, cut to your measure.</h1>
          <p>
            Khaddar, karandi, linen and wool. Buy it unstitched for your own tailor, or ready to wear. Delivered across Pakistan.
          </p>
        </div>
        <BoltHero />
      </section>

      <NewInTabs />
      <FabricGuide />
      <SaleTags />

      <section className="section promises" aria-label="How ordering works">
        <div className="container promises-grid">
          <div>
            <h2>Free delivery above {rs(shipping.freeOver)}</h2>
            <p>Below that, delivery is {rs(shipping.fee)}. Orders ship from one warehouse and arrive anywhere in Pakistan.</p>
          </div>
          <div>
            <h2>Pay when it arrives</h2>
            <p>Cash on delivery on every order. Check the parcel at the door before you pay.</p>
          </div>
          <div>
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
