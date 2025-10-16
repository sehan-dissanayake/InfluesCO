import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ScrollToTop } from './components/ScrollToTop';
import { Home } from './pages/Home';
import { BrandLogin } from './pages/BrandLogin';
import { AdminLogin } from './pages/AdminLogin';
import { BrandRegister } from './pages/BrandRegister';
import { BrandDashboard } from './pages/BrandDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminUsers } from './pages/AdminUsers';
import { AdminChannels } from './pages/AdminChannels';
import { AdminClusteringModels } from './pages/AdminClusteringModels';
import { AdminWorkflowHistory } from './pages/AdminWorkflowHistory';
import { Profile } from './pages/Profile';
import { SearchInfluencer } from './pages/SearchInfluencer';
import { AnalyzeChannel } from './pages/AnalyzeChannel';
import { SavedInfluencers } from './pages/SavedInfluencers';
import MyPlan from './pages/MyPlan';
import AuthCallback from './pages/AuthCallback';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentCancel from './pages/PaymentCancel';

function AppContent() {
  return (
    <div className="flex flex-col min-h-screen">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1 relative">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/brand/login" element={<BrandLogin />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/brand/register" element={<BrandRegister />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/payment/success" element={<PaymentSuccess />} />
          <Route path="/payment/cancel" element={<PaymentCancel />} />
          <Route
            path="/brand/dashboard"
            element={
              <ProtectedRoute allowedRoles={['brand']}>
                <BrandDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/brand/search-influencer"
            element={
              <ProtectedRoute allowedRoles={['brand']}>
                <SearchInfluencer />
              </ProtectedRoute>
            }
          />
          <Route
            path="/brand/analyze-channel"
            element={
              <ProtectedRoute allowedRoles={['brand']}>
                <AnalyzeChannel />
              </ProtectedRoute>
            }
          />
          <Route
            path="/brand/saved-influencers"
            element={
              <ProtectedRoute allowedRoles={['brand']}>
                <SavedInfluencers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/brand/my-plan"
            element={
              <ProtectedRoute allowedRoles={['brand']}>
                <MyPlan />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/channels"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminChannels />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/clustering-models"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminClusteringModels />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/workflow-history"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminWorkflowHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      <Footer />
      <Toaster position="bottom-right" />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
