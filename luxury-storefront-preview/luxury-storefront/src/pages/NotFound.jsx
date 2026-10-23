// pages/NotFound.jsx
// PURPOSE: the 404 page for unknown URLs (and unknown products/collections,
// which Shop.jsx and Product.jsx render directly).
import { Link } from 'react-router-dom'
import useDocumentTitle from '../hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Page not found')

  return (
    <section className="container-luxe flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="font-serif text-[120px] leading-none text-champagne sm:text-[180px]">404</p>
      <h1 className="mt-2 text-4xl">This page has slipped away</h1>
      <p className="mt-4 max-w-md text-sm text-charcoal-muted">
        The page you are looking for may have moved, or the piece may have sold out.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-luxe">
          Back to home
        </Link>
        <Link to="/collections/all" className="btn-outline-luxe">
          Shop all
        </Link>
      </div>
    </section>
  )
}
