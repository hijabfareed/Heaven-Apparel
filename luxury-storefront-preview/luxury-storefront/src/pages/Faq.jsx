// pages/Faq.jsx
// PURPOSE: frequently asked questions, grouped by topic, using React-Bootstrap's
// <Accordion> so each answer opens and closes smoothly.
// DATA FLOW: questions come from data/site.js (faqs). Two nested map() calls:
// the outer one renders each topic, the inner one each question in it.
import { Link } from 'react-router-dom'
import Accordion from 'react-bootstrap/Accordion'
import { faqs } from '../data/site'
import PageHeader from '../components/ui/PageHeader'
import useDocumentTitle from '../hooks/useDocumentTitle'

export default function Faq() {
  useDocumentTitle('FAQs')

  return (
    <>
      <PageHeader eyebrow="Help centre" title="Frequently Asked Questions" crumbs={[{ label: 'FAQs' }]} />
      <div className="container-luxe max-w-3xl py-14 lg:py-20">
        {faqs.map((group) => (
          <section key={group.topic} className="mb-12">
            <h2 className="mb-4 text-3xl">{group.topic}</h2>
            <Accordion flush alwaysOpen>
              {group.items.map((item, i) => (
                /* eventKey must be unique inside one Accordion, so we use the index. */
                <Accordion.Item key={item.q} eventKey={String(i)}>
                  <Accordion.Header>{item.q}</Accordion.Header>
                  <Accordion.Body className="text-sm leading-relaxed text-charcoal-muted">{item.a}</Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          </section>
        ))}

        <div className="bg-ivory p-8 text-center">
          <p className="font-serif text-2xl">Still have a question?</p>
          <Link to="/contact" className="btn-luxe mt-5">
            Contact customer care
          </Link>
        </div>
      </div>
    </>
  )
}
