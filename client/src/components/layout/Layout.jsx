// ---------------------------------------------------------------------------
// Layout.jsx
// The shared page frame: Header on top, the current page in the middle
// (<Outlet /> is where React Router drops the matched child route) and the
// Footer at the bottom. Also scrolls to the top on every route change.
// ---------------------------------------------------------------------------
import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import CartSidebar from '../cart/CartSidebar.jsx';
import PromoPopup from './PromoPopup.jsx';

export default function Layout() {
  const { pathname } = useLocation();

  // useEffect: jump to the top whenever the path changes (not on query changes)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1"><Outlet /></main>
      <Footer />
      <CartSidebar />
      <PromoPopup />
    </div>
  );
}
