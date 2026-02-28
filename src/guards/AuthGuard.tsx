import { Navigate, Outlet } from 'react-router-dom';
import { useSession } from '../hooks/useSession';

export function AuthGuard() {
  const { documentNumber } = useSession();

  if (!documentNumber) {
    return <Navigate to="/access" replace />;
  }

  return <Outlet />;
}
