import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Permission } from '../types/domain';
import { useAuth } from '../auth/AuthContext';

export function ProtectedRoute({ anyOf }: { anyOf?: Permission[] }) {
  const { session } = useAuth();
  const location = useLocation();
  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (anyOf?.length && !anyOf.some((permission) => session.permissions.includes(permission))) {
    return <Navigate to="/forbidden" replace />;
  }
  return <Outlet />;
}
