import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../authContext';

export default function Protected({ children }) {
  const { user, ready } = useAuth();
  const loc = useLocation();
  if (!ready) return <div className="loading">Loading…</div>;
  return user ? children : <Navigate to="/login" state={{ from: loc.pathname }} replace />;
}
