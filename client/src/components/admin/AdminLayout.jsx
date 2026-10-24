// ---------------------------------------------------------------------------
// AdminLayout.jsx
// Frame for every /admin page.
//   - Desktop: a fixed sidebar on the left (logo card, grouped links with
//     icons, Logout at the bottom).
//   - Phone/tablet: a top bar with a menu button; the same sidebar slides in
//     as a drawer. Choosing a link closes the drawer.
// The page content is rendered on the right (<Outlet />). This layout is
// rendered INSIDE <AdminRoute>, so only admins ever see it.
// ---------------------------------------------------------------------------
import { useState } from 'react';
import { NavLink, Link, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { MenuIcon, CloseIcon } from '../ui/Icons.jsx';

// Small line icons for the sidebar (24px grid, stroke only)
const iconPaths = {
  dashboard: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
  products: 'M3 12l9-9 9 9-9 9zM8 8.5h.01',
  orders: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  customers: 'M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM21 19v-1a4 4 0 00-3-3.9M16 4.1a3.5 3.5 0 010 6.8',
  categories: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17l9 5 9-5',
  content: 'M4 5h16M4 10h10M4 15h16M4 20h10',
  admins: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zM9 12l2 2 4-4',
  account: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
  logout: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
  store: 'M3 9l2-5h14l2 5M3 9v11h18V9M9 20v-6h6v6',
};

const Icon = ({ name }) => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={iconPaths[name]} />
  </svg>
);

// Sections of the sidebar. Each link has an icon and a label.
const sections = [
  { title: 'Dashboard', links: [{ to: '/admin', label: 'Overview', icon: 'dashboard', end: true }] },
  {
    title: 'Manage',
    links: [
      { to: '/admin/products', label: 'Products', icon: 'products' },
      { to: '/admin/orders', label: 'Orders', icon: 'orders' },
      { to: '/admin/customers', label: 'Customers', icon: 'customers' },
      { to: '/admin/categories', label: 'Categories', icon: 'categories' },
      { to: '/admin/content', label: 'Site content', icon: 'content' },
    ],
  },
];

export default function AdminLayout() {
  const { user, logout, isSuperAdmin } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // The Admins page is only offered to super admins; Account (change password) is for everyone
  const accountLinks = [
    ...(isSuperAdmin ? [{ to: '/admin/admins', label: 'Admins', icon: 'admins' }] : []),
    { to: '/admin/account', label: 'Account', icon: 'account' },
  ];
  const allSections = [...sections, { title: 'Account', links: accountLinks }];

  // Sidebar content, used by both the desktop column and the phone drawer
  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="p-5">
        {/* Logo sits directly on the maroon sidebar (no card behind it) */}
        <Link to="/admin" onClick={() => setDrawerOpen(false)} className="block px-2 text-center">
          <img src="/assets/brand/heaven-apparel-mark.png" alt="Heaven Apparel" className="mx-auto h-16 w-auto" />
          <span className="mt-3 block font-logo text-[13px] uppercase tracking-[0.18em] text-ivory">Heaven Apparel</span>
          <span className="mt-1 block text-[10px] uppercase tracking-[0.3em] text-gold-400">Admin Dashboard</span>
        </Link>
      </div>

      <nav className="thin-scroll flex-1 overflow-y-auto px-3 pb-4" aria-label="Admin">
        {/* allSections.map: a labelled group of links */}
        {allSections.map((section) => (
          <div key={section.title} className="mb-5">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold-400/80">{section.title}</p>
            <div className="space-y-1">
              {section.links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-r-lg border-l-4 px-3 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-gold bg-ivory/10 text-white'
                        : 'border-transparent text-ivory/75 hover:bg-ivory/5 hover:text-white'
                    }`
                  }
                >
                  <Icon name={l.icon} />
                  {l.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-3 border-t border-ivory/15 p-5">
        <p className="truncate text-xs text-ivory/70">{user?.name}</p>
        <Link to="/" className="flex items-center gap-3 px-3 py-2 text-sm text-ivory/75 hover:text-white">
          <Icon name="store" />
          View store
        </Link>
        <button
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-ivory/25 py-3 text-sm font-medium text-ivory hover:bg-ivory/10"
        >
          <Icon name="logout" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory-100 md:flex">
      {/* Desktop sidebar */}
      <aside className="hidden bg-maroon text-ivory md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col">
        {sidebar}
      </aside>

      {/* Phone/tablet top bar */}
      <div className="flex items-center justify-between bg-maroon px-4 py-3 text-ivory md:hidden">
        <button onClick={() => setDrawerOpen(true)} aria-label="Open admin menu" className="p-1">
          <MenuIcon className="h-6 w-6" />
        </button>
        <span className="font-logo text-[13px] font-medium uppercase tracking-[0.12em]">Heaven Apparel</span>
        <Link to="/" className="text-[11px] uppercase tracking-widest text-gold-400">Store</Link>
      </div>

      {/* Phone/tablet drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button className="absolute inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} aria-label="Close admin menu" />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-maroon text-ivory shadow-soft">
            <button onClick={() => setDrawerOpen(false)} aria-label="Close" className="absolute right-3 top-3 p-1 text-ivory">
              <CloseIcon className="h-5 w-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <main className="admin-area min-w-0 flex-1 p-4 sm:p-6 lg:p-10">
        <Outlet />
      </main>
    </div>
  );
}
