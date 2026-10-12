// ---------------------------------------------------------------------------
// App.jsx
// Root component: wraps the app in its context providers and declares every
// route. Pages are added here day by day.
// ---------------------------------------------------------------------------
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { WishlistProvider } from './context/WishlistContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import Layout from './components/layout/Layout.jsx';
import { ProtectedRoute, AdminRoute } from './components/layout/ProtectedRoute.jsx';
import Container from './components/ui/Container.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import ProductListing from './pages/ProductListing.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import InfoPage from './pages/InfoPage.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderConfirmation from './pages/OrderConfirmation.jsx';
import Orders from './pages/Orders.jsx';
import OrderDetail from './pages/OrderDetail.jsx';
import NotFound from './pages/NotFound.jsx';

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
      <AuthProvider>
        <WishlistProvider>
          <CartProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />

                {/* Catalogue */}
                <Route path="/category/:slug" element={<ProductListing mode="category" />} />
                <Route path="/collection/:slug" element={<ProductListing mode="collection" />} />
                <Route path="/product/:slug" element={<ProductDetail />} />
                <Route path="/info/:slug" element={<InfoPage />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/wishlist" element={<Placeholder title="Wishlist" />} />

                {/* Logged-in customers only */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/order-confirmation/:id" element={<OrderConfirmation />} />
                  <Route path="/orders" element={<Orders />} />
                  <Route path="/orders/:id" element={<OrderDetail />} />
                </Route>

                {/* Admins only */}
                <Route element={<AdminRoute />}>
                  <Route path="/admin" element={<Placeholder title="Admin" />} />
                </Route>

                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </CartProvider>
        </WishlistProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
