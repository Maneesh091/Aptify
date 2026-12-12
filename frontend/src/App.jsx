import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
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

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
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
              <Route path="practice" element={<StudentSectionPage />} />
              <Route path="general" element={<Navigate to="/dashboard/practice" replace />} />
              <Route path="course" element={<Navigate to="/dashboard/practice" replace />} />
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
