// components/ui/PageHeader.jsx
// PURPOSE: the title band at the top of inner pages (About, FAQ, Cart ...),
// with breadcrumbs so shoppers always know where they are.
// DATA FLOW: pages pass title, eyebrow, optional text and a crumbs array.
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

export default function PageHeader({ eyebrow, title, text, crumbs = [] }) {
  return (
    <section className="border-b border-[#e6dfd2] bg-ivory py-12 text-center sm:py-16">
      <div className="container-luxe">
        <Breadcrumbs crumbs={crumbs} />
        {eyebrow && <p className="eyebrow mt-6">{eyebrow}</p>}
        <h1 className="mt-2 text-5xl sm:text-6xl">{title}</h1>
        {text && <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-charcoal-muted">{text}</p>}
      </div>
    </section>
  )
}

// crumbs looks like [{ label: 'Shop', to: '/collections/all' }, { label: 'Masaya' }]
// The last crumb has no "to" because it is the current page.
export function Breadcrumbs({ crumbs, className = 'justify-center' }) {
  return (
    <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-charcoal-muted ${className}`}>
      <Link to="/" className="hover:text-charcoal">
        Home
      </Link>
      {crumbs.map((crumb) => (
        <span key={crumb.label} className="flex items-center gap-1.5">
          <ChevronRight size={12} />
          {crumb.to ? (
            <Link to={crumb.to} className="hover:text-charcoal">
              {crumb.label}
            </Link>
          ) : (
            <span className="text-charcoal">{crumb.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}
