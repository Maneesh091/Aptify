import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { CalmLoader } from './UiPrimitives.jsx';

// Guards routes by authentication status and optional role requirement.
export default function ProtectedRoute({ children, allowedRole }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)]">
        <CalmLoader label="Opening your workspace" sublabel="Checking your account..." />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  return children;
}
