// Contact page: ways to reach the store + FAQ.
// The form opens WhatsApp with the message prefilled, which works with no backend.

import { useState } from 'react'
import { site, shipping } from '../data/site'
import { rs } from '../utils/format'

const faqs = [
  {
    q: 'How long does delivery take?',
    a: 'Most orders arrive within 3 to 5 working days, depending on your city. (Placeholder: confirm the real timing with the client.)',
  },
  { q: 'Is cash on delivery available?', a: 'Yes, on every order, anywhere in Pakistan.' },
  { q: 'What does free delivery mean?', a: `Orders above ${rs(shipping.freeOver)} ship free. Below that, delivery is ${rs(shipping.fee)}.` },
  {
    q: 'Can I exchange an item?',
    a: 'Contact us on WhatsApp with your order number and we will arrange it. (Placeholder: add the real exchange policy here.)',
  },
  { q: 'How much cloth is in an unstitched suit?', a: 'Each piece listed, such as shirt, dupatta and trouser, is 2.5 metres unless the product page says otherwise.' },
]

export default function Contact() {
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')

  const send = (e) => {
    e.preventDefault()
    const text = encodeURIComponent(`Hello, I'm ${name}. ${message}`)
    window.open(`https://wa.me/${site.whatsapp}?text=${text}`, '_blank', 'noopener')
  }

  return (
    <div className="container contact">
      <h1>Contact us</h1>
      <div className="contact-grid">
        <section aria-labelledby="reach">
          <h2 id="reach" className="h-small">
            Reach us
          </h2>
          <dl className="guide-facts">
            <div>
              <dt>WhatsApp</dt>
              <dd>
                <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">
                  {site.whatsappDisplay}
                </a>
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </dd>
            </div>
            <div>
              <dt>Hours</dt>
              <dd>{site.hours}</dd>
            </div>
          </dl>
        </section>

        <form onSubmit={send}>
          <h2 className="h-small">Send a message on WhatsApp</h2>
          <div className="field">
            <label htmlFor="c-name">Your name</label>
            <input id="c-name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="c-msg">Message</label>
            <textarea id="c-msg" rows="4" value={message} onChange={(e) => setMessage(e.target.value)} required />
          </div>
          <button type="submit" className="btn">
            Open WhatsApp
          </button>
        </form>
      </div>

      <section id="faq" className="faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Delivery and exchange</h2>
        <div className="accordion">
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
