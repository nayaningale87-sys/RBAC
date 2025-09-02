import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { isAuthenticated } from './utils/auth';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import AdminPage from './pages/AdminPage';
import EditorPage from './pages/EditorPage';
import ViewerPage from './pages/ViewerPage';

// RBAC: Main App component with role-based routing
const App = () => {
  return (
    <Router>
      <Routes>
        {/* RBAC: Public route */}
        <Route
          path="/login"
          element={
            isAuthenticated() ? <Navigate to="/dashboard" replace /> : <Login />
          }
        />

        {/* RBAC: Protected routes with role-based access */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRoles="Admin">
              <AdminPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/editor"
          element={
            <ProtectedRoute requiredRoles="Editor">
              <EditorPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/viewer"
          element={
            <ProtectedRoute requiredRoles="Viewer">
              <ViewerPage />
            </ProtectedRoute>
          }
        />

        {/* RBAC: Dashboard route - redirects based on role */}
        <Route
          path="/dashboard"
          element={<DashboardRedirect />}
        />

        {/* RBAC: Default redirect */}
        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        {/* RBAC: Catch all - redirect to dashboard */}
        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>
    </Router>
  );
};

// RBAC: Dashboard redirect component based on user role
const DashboardRedirect = () => {
  const { getUserRole } = require('./utils/auth');
  const role = getUserRole();

  if (role === 'Admin') {
    return <Navigate to="/admin" replace />;
  } else if (role === 'Editor') {
    return <Navigate to="/editor" replace />;
  } else if (role === 'Viewer') {
    return <Navigate to="/viewer" replace />;
  } else {
    return <Navigate to="/login" replace />;
  }
};

export default App;
