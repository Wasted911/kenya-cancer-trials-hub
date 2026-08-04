import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * ProtectedRoute — wraps routes requiring authentication.
 * Optionally restricts by role.
 *
 * Usage:
 *   <Route element={<ProtectedRoute roles={['PATIENT']}><PatientDashboard /></ProtectedRoute>} />
 */
export default function ProtectedRoute({ children, roles }) {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) return null;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="glass-panel p-8 text-center max-w-md">
          <div className="text-5xl mb-4">🔒</div>
          <h2 className="text-xl font-bold mb-2">Access Denied</h2>
          <p className="text-white/50 text-sm mb-4">
            You don't have permission to access this page.
            Required role: <span className="text-accent font-medium">{roles.join(' or ')}</span>
          </p>
          <a href="/" className="text-accent hover:underline text-sm">← Back to Dashboard</a>
        </div>
      </div>
    );
  }

  return children;
}
