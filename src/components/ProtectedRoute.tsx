import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useStore } from '../store/useStore';

export default function ProtectedRoute() {
  const userId = useStore((s) => s.currentUserId);
  const location = useLocation();
  return userId !== null ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}
