import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { AdminRoute } from './AdminRoute';

// Lazy load pages for code splitting
const Home = lazy(() => import('../pages/Home'));
const Login = lazy(() => import('../pages/auth/Login'));
const Signup = lazy(() => import('../pages/auth/Signup'));
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const QuizPage = lazy(() => import('../pages/user/QuizPage'));
const ResultPage = lazy(() => import('../pages/user/ResultPage'));
const AlreadySubmitted = lazy(() => import('../pages/user/AlreadySubmitted'));

// Loading fallback
const PageLoader = () => (
  <div className="flex h-[80vh] items-center justify-center">
    <div className="w-8 h-8 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin"></div>
  </div>
);

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Home />} />
        
        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/user" element={<Login />} /> {/* user route directs to login before auth */}
        
        {/* Protected User Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/result" element={<ResultPage />} />
          <Route path="/submitted" element={<AlreadySubmitted />} />
        </Route>

        {/* Admin Routes */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
