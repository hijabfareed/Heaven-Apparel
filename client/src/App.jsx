// ---------------------------------------------------------------------------
// App.jsx
// Root component: wraps the app in its context providers and declares every
// route. Three route groups:
//   1. Public + customer pages inside the storefront <Layout>
//   2. /admin pages inside <AdminRoute> (admins only) with <AdminLayout>
//   3. everything else -> 404
// ---------------------------------------------------------------------------
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ContentProvider } from './context/ContentContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { WishlistProvider } from './context/WishlistContext.jsx';
import { CategoriesProvider } from './context/CategoriesContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import Layout from './components/layout/Layout.jsx';
import { ProtectedRoute, AdminRoute, SuperAdminRoute } from './components/layout/ProtectedRoute.jsx';
import AdminLayout from './components/admin/AdminLayout.jsx';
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
import AdminLogin from './pages/admin/AdminLogin.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import Products from './pages/admin/Products.jsx';
import ProductForm from './pages/admin/ProductForm.jsx';
import AdminOrders from './pages/admin/AdminOrders.jsx';
import AdminOrderDetail from './pages/admin/AdminOrderDetail.jsx';
import AdminCategories from './pages/admin/AdminCategories.jsx';
import CategoryForm from './pages/admin/CategoryForm.jsx';
import AdminAdmins from './pages/admin/AdminAdmins.jsx';
import AdminAccount from './pages/admin/AdminAccount.jsx';
import AdminContent from './pages/admin/AdminContent.jsx';
import AdminContentEdit from './pages/admin/AdminContentEdit.jsx';
import AdminForgotPassword from './pages/admin/AdminForgotPassword.jsx';
import AdminResetPassword from './pages/admin/AdminResetPassword.jsx';
import NotFound from './pages/NotFound.jsx';
import ScrollButtons from './components/layout/ScrollButtons.jsx';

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
      <ContentProvider>
      <AuthProvider>
        <CategoriesProvider>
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

              {/* Separate admin sign-in page (public, no storefront header/footer) */}
              <Route path="/admin/login" element={<AdminLogin />} />
              {/* Password reset by email: public, because the admin cannot sign in yet */}
              <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />
              <Route path="/admin/reset-password/:token" element={<AdminResetPassword />} />

              {/* Admins only: own layout (sidebar), no storefront header/footer */}
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="products" element={<Products />} />
                  <Route path="products/new" element={<ProductForm />} />
                  <Route path="products/:id/edit" element={<ProductForm />} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="orders/:id" element={<AdminOrderDetail />} />
                  <Route path="categories" element={<AdminCategories />} />
                  <Route path="categories/new" element={<CategoryForm />} />
                  <Route path="categories/:id/edit" element={<CategoryForm />} />
                  {/* Site content: the words and photos of every section of the website */}
                  <Route path="content" element={<AdminContent />} />
                  <Route path="content/:key" element={<AdminContentEdit />} />
                  {/* My account: change password (every admin) */}
                  <Route path="account" element={<AdminAccount />} />
                  {/* Admin accounts: super admins only */}
                  <Route element={<SuperAdminRoute />}>
                    <Route path="admins" element={<AdminAdmins />} />
                  </Route>
                </Route>
              </Route>
            </Routes>
            {/* floating up / down scroll buttons, shown on every screen */}
            <ScrollButtons />
          </CartProvider>
        </WishlistProvider>
        </CategoriesProvider>
      </AuthProvider>
      </ContentProvider>
    </BrowserRouter>
  );
}
