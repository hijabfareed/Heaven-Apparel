// ---------------------------------------------------------------------------
// ProtectedRoute.jsx
// Route guards used in App.jsx:
//   <ProtectedRoute>  -> a logged-in CUSTOMER (else redirect to /login; admins use /admin)
//   <AdminRoute>      -> role "admin" only (everyone else goes to /admin/login)
//   <SuperAdminRoute> -> admins flagged as super admin only (other admins go to /admin)
// The page the visitor wanted is passed in `state.from` so login can send
// them back there afterwards.
// ---------------------------------------------------------------------------
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { Spinner } from '../ui/Skeleton.jsx';

const Checking = () => (
  <div className="flex min-h-[40vh] items-center justify-center"><Spinner className="h-8 w-8" /></div>
);

export function ProtectedRoute() {
  const { shopper: user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Checking />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <Outlet />; // render the nested child route
}

export function AdminRoute() {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <Checking />;
  // Anyone who is not a logged-in admin is sent to the separate admin login page
  if (!user || !isAdmin) return <Navigate to="/admin/login" replace />;
  return <Outlet />;
}

// Only super admins may see the admin-accounts page; normal admins are sent back to the dashboard
export function SuperAdminRoute() {
  const { user, loading, isAdmin, isSuperAdmin } = useAuth();
  if (loading) return <Checking />;
  if (!user || !isAdmin) return <Navigate to="/admin/login" replace />;
  if (!isSuperAdmin) return <Navigate to="/admin" replace />;
  return <Outlet />;
}
