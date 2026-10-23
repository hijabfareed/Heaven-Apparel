// ---------------------------------------------------------------------------
// AdminLayout.jsx
// Frame for every /admin page: a sidebar (collapses into a top bar on small
// screens) and the page content on the right (<Outlet />). It is rendered
// INSIDE <AdminRoute>, so only admins ever see it.
// ---------------------------------------------------------------------------
import { NavLink, Link, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/customers', label: 'Customers' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/content', label: 'Site content' },
];

export default function AdminLayout() {
  const { user, logout, isSuperAdmin } = useAuth();
  // The Admins page is only offered to super admins
  // "Account" (change password) is offered to every admin, so it comes last
  const visibleLinks = [
    ...links,
    ...(isSuperAdmin ? [{ to: '/admin/admins', label: 'Admins' }] : []),
    { to: '/admin/account', label: 'Account' },
  ];

  return (
    <div className="min-h-screen bg-ivory-100 md:flex">
      <aside className="bg-maroon text-ivory md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0">
        <div className="flex items-center justify-between px-5 py-4 md:block md:py-8">
          <Link to="/admin" className="block">
            <span className="block whitespace-nowrap font-logo text-[15px] font-medium uppercase tracking-[0.16em]">Heaven Apparel</span>
            <span className="mt-1 block text-[10px] uppercase tracking-[0.3em] text-gold-400">Admin Dashboard</span>
          </Link>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:block md:space-y-1 md:px-3" aria-label="Admin">
          {/* visibleLinks.map: one sidebar link per admin section */}
          {visibleLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `block shrink-0 px-4 py-3 text-sm font-semibold uppercase tracking-widest transition-colors ${
                  isActive ? 'bg-ivory text-maroon' : 'text-ivory/80 hover:bg-maroon-600'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden border-t border-ivory/15 p-5 text-xs md:absolute md:bottom-0 md:block md:w-60">
          <p className="truncate font-semibold text-ivory/80">{user?.name}</p>
          <div className="mt-3 flex gap-4 font-semibold uppercase tracking-widest">
            <Link to="/" className="text-gold-400 hover:text-white">View store</Link>
            <button onClick={logout} className="hover:text-white">Logout</button>
          </div>
        </div>
      </aside>

      <main className="admin-area min-w-0 flex-1 p-4 sm:p-6 lg:p-10">
        {/* Mobile-only account bar (sidebar footer is hidden on small screens) */}
        <div className="mb-4 flex items-center justify-between text-xs uppercase tracking-widest md:hidden">
          <Link to="/" className="text-maroon">View store</Link>
          <button onClick={logout}>Logout</button>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
