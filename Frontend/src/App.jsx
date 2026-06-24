import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import AuthProvider from './context/AuthContext';
import ToastProvider from './components/common/ToastProvider';
import AppShell from './components/layout/AppShell';
import ProtectedRoute from './components/layout/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import UploadPage from './pages/UploadPage';
import EvidenceReviewPage from './pages/EvidenceReviewPage';
import ExceptionQueuePage from './pages/ExceptionQueuePage';
import AuditLogPage from './pages/AuditLogPage';
import ExportCenterPage from './pages/ExportCenterPage';
import ProgramListPage from './pages/ProgramListPage';
import ProgramDetailPage from './pages/ProgramDetailPage';
import NotFoundPage from './pages/NotFoundPage';

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppShell />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'upload', element: <UploadPage /> },
      { path: 'evidence', element: <EvidenceReviewPage /> },
      { path: 'exceptions', element: <ExceptionQueuePage /> },
      { path: 'audit-log', element: <AuditLogPage /> },
      { path: 'export', element: <ExportCenterPage /> },
      { path: 'programs', element: <ProgramListPage /> },
      { path: 'programs/:id', element: <ProgramDetailPage /> },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </AuthProvider>
  );
}
