import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ProtectedRoute, GuestRoute } from './components/common/ProtectedRoute';
import Navbar from './components/layout/Navbar';
import CartSidebar from './components/layout/CartSidebar';

import LandingPage      from './pages/LandingPage';
import HomePage         from './pages/HomePage';
import LoginPage        from './pages/LoginPage';
import SignupPage        from './pages/SignupPage';
import OutletPage       from './pages/OutletPage';
import CheckoutPage     from './pages/CheckoutPage';
import MyOrdersPage     from './pages/MyOrdersPage';
import ProfilePage      from './pages/ProfilePage';
import AdminDashboard   from './pages/AdminDashboard';
import GoogleCallbackPage from './pages/GoogleCallbackPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import NotificationsPage from './pages/NotificationsPage';
import SearchPage       from './pages/SearchPage';
import SuperAdminAnalytics from './pages/SuperAdminAnalytics';

const TOAST_OPTS = {
  style: {
    background: 'rgba(255,255,255,0.95)',
    backdropFilter: 'blur(12px)',
    color: '#191c1d',
    border: '1px solid rgba(153,71,0,0.12)',
    borderRadius: '16px',
    fontSize: '14px',
    fontWeight: '600',
    fontFamily: 'Urbanist, sans-serif',
    boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
  },
  success: { iconTheme: { primary: '#994700', secondary: 'white' } },
  error:   { iconTheme: { primary: '#ba1a1a', secondary: 'white' } },
};

function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <CartSidebar />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster position="top-right" toastOptions={TOAST_OPTS} />
          <Routes>
            {/* OAuth callback */}
            <Route path="/auth/callback" element={<GoogleCallbackPage />} />

            {/* Guest-only auth pages (no Navbar) */}
            <Route path="/login"  element={<GuestRoute><LoginPage /></GuestRoute>} />
            <Route path="/signup" element={<GuestRoute><SignupPage /></GuestRoute>} />

            {/* Public pages */}
            <Route path="/"           element={<Layout><LandingPage /></Layout>} />
            <Route path="/outlets"    element={<Layout><HomePage /></Layout>} />
            <Route path="/outlet/:id" element={<Layout><OutletPage /></Layout>} />
            <Route path="/search"     element={<Layout><SearchPage /></Layout>} />

            {/* Student-only */}
            <Route path="/checkout"        element={<Layout><ProtectedRoute roles={['student']}><CheckoutPage /></ProtectedRoute></Layout>} />
            <Route path="/order-success"   element={<Layout><ProtectedRoute roles={['student']}><OrderSuccessPage /></ProtectedRoute></Layout>} />
            <Route path="/order/track/:id" element={<Layout><ProtectedRoute roles={['student']}><OrderTrackingPage /></ProtectedRoute></Layout>} />
            <Route path="/my-orders"       element={<Layout><ProtectedRoute roles={['student']}><MyOrdersPage /></ProtectedRoute></Layout>} />
            <Route path="/profile"         element={<Layout><ProtectedRoute roles={['student']}><ProfilePage /></ProtectedRoute></Layout>} />
            <Route path="/notifications"   element={<Layout><ProtectedRoute roles={['student']}><NotificationsPage /></ProtectedRoute></Layout>} />

            {/* Admin — no Navbar (has own sidebar) */}
            <Route path="/admin"      element={<ProtectedRoute roles={['admin','superadmin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/superadmin" element={<ProtectedRoute roles={['superadmin']}><SuperAdminAnalytics /></ProtectedRoute>} />

            {/* 404 */}
            <Route path="*" element={
              <Layout>
                <div className="min-h-[80vh] flex flex-col items-center justify-center gap-6 text-center px-5">
                  <div className="glass-card w-28 h-28 rounded-3xl flex items-center justify-center text-5xl border border-white/60 shadow-lg">🍽️</div>
                  <div>
                    <h2 className="font-extrabold text-3xl text-on-surface">Page not found</h2>
                    <p className="text-secondary mt-2 text-sm">This page doesn't exist or was moved.</p>
                  </div>
                  <a href="/" className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">Go Home</a>
                </div>
              </Layout>
            } />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
