import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import OperatorDashboard from './pages/dashboards/OperatorDashboard';
import OperatorWeeklyData from './pages/dashboards/OperatorWeeklyData';
import KoordinatorDashboard from './pages/dashboards/KoordinatorDashboard';
import KepsekDashboard from './pages/dashboards/KepsekDashboard';
import ProposalPage from './pages/ProposalPage';
import UserManualPage from './pages/UserManualPage';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRole }) => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return <Navigate to="/login" replace />;

  const user = JSON.parse(userStr);
  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={`/dashboard/${user.role}`} replace />;
  }

  return children;
};

function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#ffffff',
            color: '#1e293b',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '14px 16px',
            fontSize: '14px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: '#fff' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#fff' },
          },
        }}
      />

      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/proposal" element={<ProposalPage />} />
          <Route path="/user-manual" element={<UserManualPage />} />

          {/* Redirect root to login */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Dashboard Routes with Layout */}
          <Route path="/dashboard" element={<MainLayout />}>
            <Route path="operator" element={
              <ProtectedRoute allowedRole="operator">
                <OperatorDashboard />
              </ProtectedRoute>
            } />
            <Route path="operator/weekly" element={
              <ProtectedRoute allowedRole="operator">
                <OperatorWeeklyData />
              </ProtectedRoute>
            } />
            <Route path="koordinator" element={
              <ProtectedRoute allowedRole="koordinator">
                <KoordinatorDashboard />
              </ProtectedRoute>
            } />
            <Route path="kepsek" element={
              <ProtectedRoute allowedRole="kepsek">
                <KepsekDashboard />
              </ProtectedRoute>
            } />
          </Route>
        </Routes>
      </Router>
    </>
  );
}

export default App;
