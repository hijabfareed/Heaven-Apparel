// ---------------------------------------------------------------------------
// App.jsx
// Root component: wraps the app in its context providers and declares every
// route. Three route groups:
//   1. Public + customer pages inside the storefront <Layout>
//   2. /admin pages inside <AdminRoute> (admins only) with <AdminLayout>
//   3. everything else -> 404
// ---------------------------------------------------------------------------
import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ContentProvider } from './context/ContentContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { WishlistProvider } from './context/WishlistContext.jsx';
import { CategoriesProvider } from './context/CategoriesContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { LoginPromptProvider } from './context/LoginPromptContext.jsx';
import Layout from './components/layout/Layout.jsx';
import { ProtectedRoute, AdminRoute, SuperAdminRoute } from './components/layout/ProtectedRoute.jsx';
import AdminLayout from './components/admin/AdminLayout.jsx';
import Home from './pages/Home.jsx';
const Login = lazy(() => import('./pages/Login.jsx'));
const Signup = lazy(() => import('./pages/Signup.jsx'));
const ProductListing = lazy(() => import('./pages/ProductListing.jsx'));
const ProductDetail = lazy(() => import('./pages/ProductDetail.jsx'));
const InfoPage = lazy(() => import('./pages/InfoPage.jsx'));
const Cart = lazy(() => import('./pages/Cart.jsx'));
const Wishlist = lazy(() => import('./pages/Wishlist.jsx'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword.jsx'));
const ResetPassword = lazy(() => import('./pages/ResetPassword.jsx'));
const Checkout = lazy(() => import('./pages/Checkout.jsx'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation.jsx'));
const Orders = lazy(() => import('./pages/Orders.jsx'));
const OrderDetail = lazy(() => import('./pages/OrderDetail.jsx'));
const PaymentSuccess = lazy(() => import('./pages/PaymentSuccess.jsx'));
const PaymentFailed = lazy(() => import('./pages/PaymentFailed.jsx'));
const PaymentCancelled = lazy(() => import('./pages/PaymentCancelled.jsx'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin.jsx'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const Products = lazy(() => import('./pages/admin/Products.jsx'));
const ProductForm = lazy(() => import('./pages/admin/ProductForm.jsx'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders.jsx'));
const AdminCustomers = lazy(() => import('./pages/admin/AdminCustomers.jsx'));
const AdminOrderDetail = lazy(() => import('./pages/admin/AdminOrderDetail.jsx'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories.jsx'));
const CategoryForm = lazy(() => import('./pages/admin/CategoryForm.jsx'));
const AdminAdmins = lazy(() => import('./pages/admin/AdminAdmins.jsx'));
const AdminAccount = lazy(() => import('./pages/admin/AdminAccount.jsx'));
const AdminContent = lazy(() => import('./pages/admin/AdminContent.jsx'));
const AdminContentEdit = lazy(() => import('./pages/admin/AdminContentEdit.jsx'));
const AdminForgotPassword = lazy(() => import('./pages/admin/AdminForgotPassword.jsx'));
const AdminResetPassword = lazy(() => import('./pages/admin/AdminResetPassword.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
import ScrollButtons from './components/layout/ScrollButtons.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
      <LoginPromptProvider>
      <ContentProvider>
      <AuthProvider>
        <CategoriesProvider>
        <WishlistProvider>
          <CartProvider>
            {/* pages load when first opened; this keeps the first download small */}
            <Suspense fallback={<div className="min-h-[50vh]" aria-busy="true" />}>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />
                <Route path="/signup" element={<Signup />} />

                {/* Catalogue */}
                <Route path="/category/:slug" element={<ProductListing mode="category" />} />
                <Route path="/collection/:slug" element={<ProductListing mode="collection" />} />
                <Route path="/search" element={<ProductListing mode="search" />} />
                <Route path="/product/:slug" element={<ProductDetail />} />
                <Route path="/info/:slug" element={<InfoPage />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/wishlist" element={<Wishlist />} />

                {/* Logged-in customers only */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/order-confirmation/:id" element={<OrderConfirmation />} />
                  <Route path="/orders" element={<Orders />} />
                  <Route path="/orders/:id" element={<OrderDetail />} />
                  <Route path="/payment/success/:id" element={<PaymentSuccess />} />
                  <Route path="/payment/failed/:id" element={<PaymentFailed />} />
                  <Route path="/payment/cancelled/:id" element={<PaymentCancelled />} />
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
                  <Route path="customers" element={<AdminCustomers />} />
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
            </Suspense>
            {/* floating up / down scroll buttons, shown on every screen */}
            <ScrollButtons />
          </CartProvider>
        </WishlistProvider>
        </CategoriesProvider>
      </AuthProvider>
      </ContentProvider>
      </LoginPromptProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
