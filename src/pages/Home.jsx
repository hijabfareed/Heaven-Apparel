// Home page: composes the sections. Each section is its own component,
// so this file reads like an outline of the page.

import { Link } from 'react-router-dom'
import BoltHero from '../components/BoltHero'
import FabricGuide from '../components/FabricGuide'
import SaleTags from '../components/SaleTags'
import ProductCard from '../components/ProductCard'
import { products } from '../data/products'
import { shipping, site } from '../data/site'
import { rs } from '../utils/format'

export default function Home() {
  // The 10 newest items (two full rows in the 5-column desktop grid).
  // .filter keeps new ones, .slice(0, 10) takes the first 10.
  const arrivals = products.filter((p) => p.isNew).slice(0, 10)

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

      <section className="section" aria-labelledby="arrivals-title">
        <div className="container">
          <div className="section-head">
            <h2 id="arrivals-title">New this season</h2>
            <Link to="/shop?sort=new" className="link-btn">
              See all new arrivals
            </Link>
          </div>
          <div className="grid">
            {arrivals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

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
