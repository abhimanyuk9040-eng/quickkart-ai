import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F7F7]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#F7D51D] border-t-[#111111] rounded-full animate-spin" />
          <p className="text-sm font-semibold text-neutral-500">Loading QuickKart...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (roles?.includes('admin')) {
      return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }
    if (roles?.includes('delivery_partner')) {
      return <Navigate to="/delivery/login" state={{ from: location }} replace />;
    }
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'delivery_partner') return <Navigate to="/delivery" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}
