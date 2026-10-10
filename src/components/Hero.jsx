// Hero: the first screen of the home page, styled like a fashion-house campaign.
// Left: the season's headline and the two main ways in (shop all, unstitched).
// Right: an editorial composition of cloth in arched frames, drawn with the same
// FabricSwatch component the products use, so no photographs are needed.
// When real campaign photos arrive, swap the two <FabricSwatch> for <img> tags.

import { Link } from 'react-router-dom'
import FabricSwatch from './FabricSwatch'
import { shipping } from '../data/site'
import { rs } from '../utils/format'

// Tiny fake products that tell the fabric drawing which colour and print to use
const mainCloth = { id: 'hero-main', work: 'Embroidered', color: 'maroon', category: 'formal' }
const sideCloth = { id: 'hero-side-a', work: 'Printed', color: 'beige', category: 'shawl' }

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Winter collection 2026</p>
          <h1 id="hero-title">
            Woven for winter, <em>tailored</em> for you.
          </h1>
          <p className="hero-lede">
            Khaddar, karandi, linen and pashmina, chosen bolt by bolt. Buy it unstitched for your own tailor, or ready to wear tomorrow.
          </p>
          <div className="hero-cta">
            <Link to="/shop?sort=new" className="btn btn-gold btn-lg">
              Shop the collection
            </Link>
            <Link to="/shop?cat=unstitched" className="btn btn-light btn-lg">
              Explore unstitched
            </Link>
          </div>
          <ul className="hero-trust">
            <li>Free delivery over {rs(shipping.freeOver)}</li>
            <li>Cash on delivery</li>
            <li>Delivered across Pakistan</li>
          </ul>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="arch arch-main">
            <FabricSwatch product={mainCloth} variant="cloth" />
          </div>
          <div className="arch arch-side">
            <FabricSwatch product={sideCloth} variant="cloth" />
          </div>
          {/* Rotating seal: text set on a circle with SVG textPath */}
          <svg className="seal" viewBox="0 0 120 120">
            <defs>
              <path id="seal-ring" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" />
            </defs>
            <text>
              <textPath href="#seal-ring" textLength="272">
                HEAVEN APPAREL &#183; NEW SEASON &#183; 2026 &#183;
              </textPath>
            </text>
            <path d="M60 50 L62.4 57.6 L70 60 L62.4 62.4 L60 70 L57.6 62.4 L50 60 L57.6 57.6 Z" />
          </svg>
          <p className="hero-caption">
            <span>Look 01</span> Formal, maroon
          </p>
        </div>
      </div>
    </section>
  )
}
