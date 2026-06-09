import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { ToastContainer } from './components/ToastContainer';
import { AuthModeIndicator } from './components/AuthModeIndicator';

// Pages
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { VerifyEmail } from './pages/VerifyEmail';
import { ForgotPassword } from './pages/ForgotPassword';
import { HRDashboard } from './pages/hr/Dashboard';
import { CreateJob } from './pages/hr/CreateJob';
import { ManageJobs } from './pages/hr/ManageJobs';
import { CandidateDashboard } from './pages/candidate/Dashboard';
import { CandidateApplications } from './pages/candidate/Applications';

// FIX #9: Global error listener for debugging
window.addEventListener("error", (e) => {
  console.error("GLOBAL ERROR:", e.message);
});

function App() {
  return (
    <BrowserRouter>
      {/* Toast notifications layer */}
      <ToastContainer />
      <AuthModeIndicator />

      <Routes>
        {/* FIX #2: Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* FIX #2 + #3: HR Routes with ProtectedRoute */}
        <Route
          path="/hr/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <HRDashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr/create-job"
          element={
            <ProtectedRoute>
              <Layout>
                <CreateJob />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr/manage-jobs"
          element={
            <ProtectedRoute>
              <Layout>
                <ManageJobs />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* FIX #2 + #3: Candidate Routes with ProtectedRoute */}
        <Route
          path="/candidate/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <CandidateDashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidate/applications"
          element={
            <ProtectedRoute>
              <Layout>
                <CandidateApplications />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* FIX #2: Wildcard fallback - always go to login */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
