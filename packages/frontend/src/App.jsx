import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import ErrorBoundary from './components/common/ErrorBoundary';
import ProtectedRoute from './components/auth/ProtectedRoute';
import DashboardPage from './pages/DashboardPage';
import TrialsPage from './pages/TrialsPage';
import TrialDetailPage from './pages/TrialDetailPage';
import AnalyticsPage from './pages/AnalyticsPage';
import MapPage from './pages/MapPage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import PatientDashboard from './pages/patient/PatientDashboard';
import MedicationsPage from './pages/patient/MedicationsPage';
import RecoveryJournalPage from './pages/patient/RecoveryJournalPage';
import MyMatchesPage from './pages/patient/MyMatchesPage';
import OncologistDashboard from './pages/oncologist/OncologistDashboard';
import PatientListPage from './pages/oncologist/PatientListPage';
import PatientDetailPage from './pages/oncologist/PatientDetailPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import DeviceRegistryPage from './pages/admin/DeviceRegistryPage';
import { AuthProvider } from './context/AuthContext';

/**
 * App — root component with role-based routing.
 */
export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppShell />}>
              {/* Public routes */}
              <Route path="/" element={<DashboardPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/trials" element={<TrialsPage />} />
              <Route path="/trials/:nctId" element={<TrialDetailPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/profile" element={<ProfilePage />} />

              {/* Patient routes */}
              <Route path="/patient/dashboard" element={<ProtectedRoute roles={['PATIENT']}><PatientDashboard /></ProtectedRoute>} />
              <Route path="/patient/medications" element={<ProtectedRoute roles={['PATIENT']}><MedicationsPage /></ProtectedRoute>} />
              <Route path="/patient/journal" element={<ProtectedRoute roles={['PATIENT']}><RecoveryJournalPage /></ProtectedRoute>} />
              <Route path="/patient/matches" element={<ProtectedRoute roles={['PATIENT']}><MyMatchesPage /></ProtectedRoute>} />

              {/* Oncologist routes */}
              <Route path="/oncologist/dashboard" element={<ProtectedRoute roles={['ONCOLOGIST']}><OncologistDashboard /></ProtectedRoute>} />
              <Route path="/oncologist/patients" element={<ProtectedRoute roles={['ONCOLOGIST']}><PatientListPage /></ProtectedRoute>} />
              <Route path="/oncologist/patients/:patientId" element={<ProtectedRoute roles={['ONCOLOGIST']}><PatientDetailPage /></ProtectedRoute>} />

              {/* Admin routes */}
              <Route path="/admin/dashboard" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/devices" element={<ProtectedRoute roles={['ADMIN']}><DeviceRegistryPage /></ProtectedRoute>} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
