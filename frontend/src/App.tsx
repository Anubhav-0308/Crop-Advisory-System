import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { ProtectedRoute, AdminRoute, PublicRoute } from './components/ProtectedRoute';
import { ToastProvider } from './components/ui/Toast';
import './index.css';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';

// Public pages
import Landing from './pages/Landing';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Protected pages
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Fields from './pages/Fields';
import FieldDetail from './pages/FieldDetail';
import FieldNew from './pages/FieldNew';
import CropHealth from './pages/CropHealth';
import Fertilizer from './pages/Fertilizer';
import Market from './pages/Market';
import MarketOpportunity from './pages/MarketOpportunity';
import Schemes from './pages/Schemes';
import SchemeDetail from './pages/SchemeDetail';
import EligibleSchemes from './pages/EligibleSchemes';
import Weather from './pages/Weather';
import Notifications from './pages/Notifications';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminSchemes from './pages/admin/AdminSchemes';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30000,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          <ToastProvider>
            <BrowserRouter>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Landing />} />
              <Route element={<PublicRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
              </Route>

              {/* Protected farmer routes */}
              <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/fields" element={<Fields />} />
                  <Route path="/fields/new" element={<FieldNew />} />
                  <Route path="/fields/:id" element={<FieldDetail />} />
                  <Route path="/crop-health" element={<CropHealth />} />
                  <Route path="/fertilizer" element={<Fertilizer />} />
                  <Route path="/market" element={<Market />} />
                  <Route path="/market/opportunity" element={<MarketOpportunity />} />
                  <Route path="/schemes" element={<Schemes />} />
                  <Route path="/schemes/eligible" element={<EligibleSchemes />} />
                  <Route path="/schemes/:id" element={<SchemeDetail />} />
                  <Route path="/weather" element={<Weather />} />
                  <Route path="/notifications" element={<Notifications />} />
                </Route>
              </Route>

              {/* Admin routes */}
              <Route element={<AdminRoute />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/admin/users" element={<AdminUsers />} />
                  <Route path="/admin/schemes" element={<AdminSchemes />} />
                </Route>
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          </ToastProvider>
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
