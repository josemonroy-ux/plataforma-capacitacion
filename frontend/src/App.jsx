import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import CollaboratorDashboard from './pages/CollaboratorDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageCourses from './pages/admin/ManageCourses';
import ManageUsers from './pages/admin/ManageUsers';
import ManagePaths from './pages/admin/ManagePaths';
import ViewProgress from './pages/admin/ViewProgress';

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />

      {/* Collaborator */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <CollaboratorDashboard />
          </ProtectedRoute>
        }
      />

      {/* Admin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute requireAdmin>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute requireAdmin>
            <ManageUsers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/courses"
        element={
          <ProtectedRoute requireAdmin>
            <ManageCourses />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/paths"
        element={
          <ProtectedRoute requireAdmin>
            <ManagePaths />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/progress"
        element={
          <ProtectedRoute requireAdmin>
            <ViewProgress />
          </ProtectedRoute>
        }
      />

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
