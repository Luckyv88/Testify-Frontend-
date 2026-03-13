import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { authAPI } from './services/api';
import Spinner from './components/common/Spinner';
import Navbar from './components/common/Navbar';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import TestConfig from './pages/TestConfig';
import TestTaking from './pages/TestTaking';
import TestResults from './pages/TestResults';
import TestHistory from './pages/TestHistory';
import HistoryDetail from './pages/HistoryDetail';
import Bookmarks from './pages/Bookmarks';
import SmartReview from './pages/SmartReview';
import Certificates from './pages/Certificates';
import Profile from './pages/Profile';

// Lazy load heavy pages
const Analytics = lazy(() => import('./pages/Analytics'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));

const PageLoader = () => (
  <div className="flex justify-center items-center min-h-[60vh]">
    <Spinner size="lg" />
  </div>
);

const ProtectedLayout = () => {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  return (
    <div className="min-h-screen bg-surface-1">
      <Navbar />
      <main className="pt-16">
        <Outlet />
      </main>
    </div>
  );
};

const AdminLayout = () => {
  const { user } = useAuthStore();
  if (user?.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return <Outlet />;
};

const GuestLayout = () => {
  const { isAuthenticated } = useAuthStore();
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
};

const App = () => {
  const { login, logout } = useAuthStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await authAPI.getMe();
        login(res.data.data.user, useAuthStore.getState().accessToken);
      } catch (error) {
        logout();
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, [login, logout]);

  if (loading) return <PageLoader />;

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Landing />} />

        {/* Guest only */}
        <Route element={<GuestLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Protected */}
        <Route element={<ProtectedLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/test/configure" element={<TestConfig />} />
          <Route path="/test/:sessionId" element={<TestTaking />} />
          <Route path="/test/:sessionId/results" element={<TestResults />} />
          <Route path="/history" element={<TestHistory />} />
          <Route path="/history/:sessionId" element={<HistoryDetail />} />
          <Route path="/analytics" element={<Suspense fallback={<PageLoader />}><Analytics /></Suspense>} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/smart-review" element={<SmartReview />} />
          <Route path="/certificates" element={<Certificates />} />
          <Route path="/profile" element={<Profile />} />

          {/* Admin only */}
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<Suspense fallback={<PageLoader />}><AdminPanel /></Suspense>} />
          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default App;
