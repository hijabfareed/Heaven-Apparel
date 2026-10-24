// ---------------------------------------------------------------------------
// AdminAuthShell.jsx
// The shared frame of the admin sign-in family of pages (login, forgot
// password, reset password): lattice background, a cream card, the brand name,
// a title and a small link row underneath. No storefront header or footer.
// ---------------------------------------------------------------------------
import { Link } from 'react-router-dom';

export default function AdminAuthShell({ title, intro, children, links = [] }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-jaali px-4 py-10">
      <div className="w-full max-w-md bg-ivory p-8 shadow-soft sm:p-10">
        <div className="text-center">
          <p className="font-logo text-2xl font-medium uppercase tracking-[0.18em] text-maroon">Heaven Apparel</p>
          <p className="text-[10px] uppercase tracking-[0.45em] text-gold">Admin panel</p>
        </div>
        <h1 className="mt-6 text-center text-xl uppercase tracking-luxe">{title}</h1>
        <span className="gold-rule" />
        {intro && <p className="mt-4 text-center text-sm text-ink-soft">{intro}</p>}

        {children}

        {links.length > 0 && (
          <p className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-ink-muted">
            {/* links.map: small underlined links under the form */}
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="underline hover:text-gold">{l.label}</Link>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}
