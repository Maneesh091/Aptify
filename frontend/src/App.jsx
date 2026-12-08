import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AuthPage from './pages/AuthPage.jsx';
import StudentLayout from './pages/StudentLayout.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import StudentSectionPage from './pages/StudentSectionPage.jsx';
import StudentHistoryPage from './pages/StudentHistoryPage.jsx';
import TestRunnerPage from './pages/TestRunnerPage.jsx';
import PerformancePage from './pages/PerformancePage.jsx';
import AdminLayout from './pages/AdminLayout.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminQuestionsPage from './pages/AdminQuestionsPage.jsx';
import AdminStudentsPage from './pages/AdminStudentsPage.jsx';

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/auth" element={<AuthPage />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRole="student">
                  <StudentLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<StudentDashboard />} />
              <Route path="general" element={<StudentSectionPage section="general" />} />
              <Route path="course" element={<StudentSectionPage section="course" />} />
              <Route path="history" element={<StudentHistoryPage />} />
            </Route>

            <Route
              path="/test/:attemptId"
              element={
                <ProtectedRoute allowedRole="student">
                  <TestRunnerPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/performance/:attemptId"
              element={
                <ProtectedRoute>
                  <PerformancePage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="questions" element={<AdminQuestionsPage />} />
              <Route path="students" element={<AdminStudentsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
