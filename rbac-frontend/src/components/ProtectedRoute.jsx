import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { canAccess } from '../utils/auth';

// RBAC: Protected route component with role-based access control
const ProtectedRoute = ({ children, requiredRoles, fallback = '/login' }) => {
  const location = useLocation();

  // RBAC: Check if user can access this route
  if (!canAccess(requiredRoles)) {
    // Redirect to login if not authenticated, or to fallback if authenticated but no permission
    return <Navigate to={fallback} state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
