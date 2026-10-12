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
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Home from './pages/Home.jsx';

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

                {/* Logged-in customers only */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/orders" element={<Placeholder title="My Orders" />} />
                </Route>

                {/* Admins only */}
                <Route element={<AdminRoute />}>
                  <Route path="/admin" element={<Placeholder title="Admin" />} />
                </Route>

                <Route path="*" element={<Placeholder title="Page not found" />} />
              </Route>
            </Routes>
          </CartProvider>
        </WishlistProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
