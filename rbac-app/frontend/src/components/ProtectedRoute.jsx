import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, permission }) => {
  const { isAuthenticated, hasPermission, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (permission && !hasPermission(permission)) {
    return (
      <div className="content-area">
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-triangle me-2"></i>
          Access Denied: You don't have permission to view this page.
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
