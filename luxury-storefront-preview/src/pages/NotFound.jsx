import { Link } from 'react-router-dom'

// Shown for unknown URLs and for product ids that don't exist.
export default function NotFound() {
  return (
    <div className="container narrow checkout-done">
      <h1>We couldn't find that page</h1>
      <p>The link may be old, or the product may no longer be available.</p>
      <Link to="/shop" className="btn">
        Browse all products
      </Link>
    </div>
  )
}
