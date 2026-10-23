// components/ui/Wordmark.jsx
// PURPOSE: the brand's text logo (no image file): a thin circular monogram
// followed by the brand name in Tenor Sans, a clean, high-fashion capital font.
// DATA FLOW: brand name comes from data/site.js. Used in Header and MenuDrawer.
import { Link } from 'react-router-dom'
import { site } from '../../data/site'

export default function Wordmark({ className = '', light = false }) {
  // "Heaven Apparel" -> "HA": split into words, take each first letter, join.
  const initials = site.brand
    .split(' ')
    .map((word) => word[0])
    .join('')

  return (
    <Link
      to="/"
      aria-label={`${site.brand} home`}
      /* Template literal picks the text colour depending on the "light" prop */
      className={`inline-flex items-center gap-1.5 whitespace-nowrap leading-none sm:gap-2.5 ${light ? 'text-white' : 'text-charcoal'} ${className}`}
    >
      {/* Monogram: initials inside a thin circle */}
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-current font-brand text-[9px] tracking-[-0.02em] sm:h-8 sm:w-8 sm:text-[11px]">
        {initials}
      </span>
      <span className="font-brand text-[15px] uppercase tracking-[0.06em] sm:text-2xl sm:tracking-[0.1em] lg:text-[26px]">{site.brand}</span>
    </Link>
  )
}
