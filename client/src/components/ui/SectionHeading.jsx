// ---------------------------------------------------------------------------
// SectionHeading.jsx
// ALL-CAPS serif section title with a small gold rule, optional subtitle and
// an optional "View All" link on the right. Used on every home section.
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';

export default function SectionHeading({ title, subtitle, linkTo, linkLabel = 'View All', align = 'center', className = '' }) {
  return (
    <div className={`mb-8 sm:mb-10 ${align === 'center' ? 'text-center' : ''} ${className}`}>
      <h2 className="text-2xl font-medium uppercase tracking-luxe text-ink sm:text-3xl">{title}</h2>
      {align === 'center' && <span className="gold-rule" />}
      {subtitle && <p className="mx-auto mt-3 max-w-xl text-sm text-ink-soft">{subtitle}</p>}
      {linkTo && (
        <Link
          to={linkTo}
          className="mt-4 inline-block border-b border-ink pb-0.5 text-xs font-medium uppercase tracking-widest hover:border-gold hover:text-gold"
        >
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
