import { Navigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

/**
 * Gate for authenticated areas. Redirects to /login when there is no user.
 * Renders its children (the AppLayout shell) when authenticated.
 */
export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
