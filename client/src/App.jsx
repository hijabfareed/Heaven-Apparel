// ---------------------------------------------------------------------------
// App.jsx
// Root component: wraps the app in its context providers and declares every
// route. Pages are added here day by day.
// ---------------------------------------------------------------------------
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { WishlistProvider } from './context/WishlistContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import Layout from './components/layout/Layout.jsx';
import Container from './components/ui/Container.jsx';

// Temporary page used until each real page is built on its day
const Placeholder = ({ title }) => (
  <Container className="py-24 text-center">
    <h1 className="text-3xl uppercase tracking-luxe">{title}</h1>
    <p className="mt-4 text-ink-soft">Coming soon.</p>
  </Container>
);

export default function App() {
  return (
    <BrowserRouter>
      <WishlistProvider>
        <CartProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Placeholder title="Heaven Apparel" />} />
              <Route path="*" element={<Placeholder title="Page not found" />} />
            </Route>
          </Routes>
        </CartProvider>
      </WishlistProvider>
    </BrowserRouter>
  );
}
