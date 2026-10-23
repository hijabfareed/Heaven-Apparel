// FabricGuide: "which cloth is right for me?"
// Tabs along the top, details for the chosen fabric below.
// This helps first-time buyers of UNSTITCHED cloth, who can't touch the fabric online.
//
// STATE: `selected` is the id of the chosen fabric. Clicking a tab changes it,
// React re-renders, and the panel below shows the new fabric from the data file.

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { fabrics, products } from '../data/products'

export default function FabricGuide() {
  const [selected, setSelected] = useState(fabrics[0].id)
  // .find returns the first item that matches the condition
  const fabric = fabrics.find((f) => f.id === selected)
  const available = products.filter((p) => p.fabric === fabric.id).length

  return (
    <section className="section guide" aria-labelledby="guide-title">
      <div className="container guide-grid">
        <div className="guide-intro">
          <h2 id="guide-title">Know your cloth before you buy it</h2>
          <p>
            Unstitched fabric is bought by the suit, so the cloth matters more than anything. Choose a fabric to see how it feels, how warm it is and how to look after it.
          </p>
        </div>

        <div className="guide-body">
          <div role="tablist" aria-label="Fabrics" className="guide-tabs">
            {fabrics.map((f) => (
              <button
                key={f.id}
                role="tab"
                type="button"
                id={`tab-${f.id}`}
                aria-selected={selected === f.id}
                aria-controls="guide-panel"
                tabIndex={selected === f.id ? 0 : -1}
                className={selected === f.id ? 'is-on' : ''}
                onClick={() => setSelected(f.id)}
              >
                {f.short}
              </button>
            ))}
          </div>

          <div id="guide-panel" role="tabpanel" aria-labelledby={`tab-${fabric.id}`} className="guide-panel">
            <h3>{fabric.label}</h3>
            <p className="guide-feel">{fabric.feel}</p>

            {/* Warmth meter: five stitches, filled up to the fabric's warmth */}
            <div className="warmth" aria-label={`Warmth ${fabric.warmth} out of 5`}>
              <span className="warmth-label">Warmth</span>
              <span className="warmth-dots" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <i key={n} className={n <= fabric.warmth ? 'on' : ''} />
                ))}
              </span>
            </div>

            <dl className="guide-facts">
              <div>
                <dt>Weight</dt>
                <dd>{fabric.weight}</dd>
              </div>
              <div>
                <dt>Season</dt>
                <dd>{fabric.season}</dd>
              </div>
              <div>
                <dt>Best for</dt>
                <dd>{fabric.best}</dd>
              </div>
              <div>
                <dt>Care</dt>
                <dd>{fabric.care}</dd>
              </div>
            </dl>

            <Link to={`/shop?fabric=${fabric.id}`} className="btn">
              Shop {fabric.short.toLowerCase()} ({available})
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
