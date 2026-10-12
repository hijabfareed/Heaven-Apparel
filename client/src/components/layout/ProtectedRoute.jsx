// ---------------------------------------------------------------------------
// ProtectedRoute.jsx
// Route guards used in App.jsx:
//   <ProtectedRoute>  -> any logged-in user (else redirect to /login)
//   <AdminRoute>      -> role "admin" only (customers go back to home)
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
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Checking />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <Outlet />; // render the nested child route
}

export function AdminRoute() {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();
  if (loading) return <Checking />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}
