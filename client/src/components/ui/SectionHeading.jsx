// ---------------------------------------------------------------------------
// SectionHeading.jsx
// Section title: small handwritten "eyebrow" line, ALL-CAPS serif heading, a
// gold diamond divider, optional subtitle and an optional "View All" link.
// Used on every home-page section.
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';

export default function SectionHeading({
  title,
  eyebrow,
  subtitle,
  linkTo,
  linkLabel = 'View All',
  align = 'center',
  light = false, // true on dark (maroon) backgrounds
  className = '',
}) {
  return (
    <div className={`mb-8 sm:mb-10 ${align === 'center' ? 'text-center' : ''} ${className}`}>
      {eyebrow && <p className="font-script text-2xl leading-none text-gold sm:text-3xl">{eyebrow}</p>}
      <h2 className={`mt-1 text-2xl font-medium uppercase tracking-luxe sm:text-4xl ${light ? 'text-ivory' : 'text-maroon'}`}>
        {title}
      </h2>
      {align === 'center' && <span className="gold-rule" />}
      {subtitle && (
        <p className={`mx-auto mt-4 max-w-xl text-sm ${light ? 'text-ivory/80' : 'text-ink-soft'}`}>{subtitle}</p>
      )}
      {linkTo && (
        <Link
          to={linkTo}
          className="mt-4 inline-block border-b border-maroon pb-0.5 text-xs font-medium uppercase tracking-widest text-maroon hover:border-gold hover:text-gold"
        >
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
