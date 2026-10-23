// components/product/ProductAccordion.jsx
// PURPOSE: the Description / Details & Care / Shipping & Returns tabs on the
// product page, built with React-Bootstrap's <Accordion>.
// DATA FLOW: Product.jsx passes the product; shipping text uses data/site.js.
import Accordion from 'react-bootstrap/Accordion'
import { Link } from 'react-router-dom'
import { site } from '../../data/site'
import { formatPrice } from '../../utils/format'

export default function ProductAccordion({ product }) {
  return (
    // defaultActiveKey="0" opens the first panel when the page loads.
    <Accordion defaultActiveKey="0" flush className="mt-10 border-t border-[#e6dfd2]">
      <Accordion.Item eventKey="0">
        <Accordion.Header>Description</Accordion.Header>
        <Accordion.Body className="text-sm leading-relaxed text-charcoal-muted">{product.description}</Accordion.Body>
      </Accordion.Item>

      <Accordion.Item eventKey="1">
        <Accordion.Header>Details &amp; Care</Accordion.Header>
        <Accordion.Body>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-charcoal-muted">
            <li>Fabric: {product.fabric}</li>
            {product.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        </Accordion.Body>
      </Accordion.Item>

      <Accordion.Item eventKey="2">
        <Accordion.Header>Shipping &amp; Returns</Accordion.Header>
        <Accordion.Body className="text-sm leading-relaxed text-charcoal-muted">
          <p>
            Free shipping on orders above {formatPrice(site.freeShippingThreshold)} within Pakistan. Worldwide delivery with DHL Express.
          </p>
          <p className="mt-2">
            Ready-to-wear pieces can be exchanged within 14 days. Made-to-order pieces are final sale.{' '}
            <Link to="/returns" className="link-underline text-charcoal">
              Read the full policy
            </Link>
          </p>
        </Accordion.Body>
      </Accordion.Item>
    </Accordion>
  )
}
