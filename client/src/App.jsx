// ---------------------------------------------------------------------------
// App.jsx
// Root component: wraps the app in its context providers and declares every
// route. Three route groups:
//   1. Public + customer pages inside the storefront <Layout>
//   3. everything else -> 404
// ---------------------------------------------------------------------------
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { WishlistProvider } from './context/WishlistContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import Layout from './components/layout/Layout.jsx';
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

// Placeholder for features scheduled for later days (wishlist page = Day 21)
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
                <Route path="/search" element={<ProductListing mode="search" />} />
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

                <Route path="*" element={<NotFound />} />
              </Route>

            </Routes>
          </CartProvider>
        </WishlistProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
