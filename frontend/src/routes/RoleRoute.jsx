import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

/**
 * Gate for role-restricted areas. Used as a layout route with nested <Route>s,
 * so it renders <Outlet /> when allowed and redirects to /dashboard otherwise.
 *
 * @param {{ allowed: string[] }} props
 */
export default function RoleRoute({ allowed }) {
  const { user } = useAuth();
  if (!allowed.includes(user?.role)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
