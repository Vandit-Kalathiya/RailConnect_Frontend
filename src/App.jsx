import { lazy, Suspense } from 'react';
import { ErrorBoundary } from './components/ui/ErrorBoundary.jsx';
import { RouteAnnouncer } from './components/navigation/RouteAnnouncer.jsx';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';

// Providers
import { AuthProvider } from "./context/AuthContext.jsx";
import { useAuth } from "./context/useAuth.js";
import { NotificationProvider } from './context/NotificationContext.jsx';
import { BookingProvider } from './context/BookingContext.jsx';
import { UIProvider } from './context/UIContext.jsx';


// Core Navigation & Layout Shell
import { Navbar } from './components/navigation/Navbar.jsx';
import { MobileNav } from './components/navigation/MobileNav.jsx';
import { NotificationDrawer } from './components/navigation/NotificationDrawer.jsx';
import { FloatingAICopilotButton } from './components/navigation/FloatingAICopilotButton.jsx';
import { ToastContainer } from './components/ui/ToastContainer.jsx';
import { Footer } from './components/layout/Footer.jsx';
import { SessionExpiredModal } from './features/auth/components/SessionExpiredModal.jsx';
import { ProtectedRoute } from './features/auth/components/ProtectedRoute.jsx';
import { RouteFallback } from './components/ui/RouteFallback.jsx';
import { EASE_OUT, DUR } from './lib/motion.js';

// Passenger Portal Pages
const HomePage = lazy(() => import('./features/home/HomePage.jsx').then(module => ({ default: module.HomePage })));
const SearchResultsPage = lazy(() => import('./features/search/SearchResultsPage.jsx').then(module => ({ default: module.SearchResultsPage })));
const BookingFlowPage = lazy(() => import('./features/booking/BookingFlowPage.jsx').then(module => ({ default: module.BookingFlowPage })));
const ConfirmationPage = lazy(() => import('./features/trips/ConfirmationPage.jsx').then(module => ({ default: module.ConfirmationPage })));
const MyTripsPage = lazy(() => import('./features/trips/MyTripsPage.jsx').then(module => ({ default: module.MyTripsPage })));
const PNRStatusTracker = lazy(() => import('./features/trips/PNRStatusTracker.jsx').then(module => ({ default: module.PNRStatusTracker })));
const ProfilePage = lazy(() => import('./features/account/ProfilePage.jsx').then(module => ({ default: module.ProfilePage })));
const HelpCenterPage = lazy(() => import('./features/support/HelpCenterPage.jsx').then(module => ({ default: module.HelpCenterPage })));
const AIAssistantPage = lazy(() => import('./features/ai/AIAssistantPage.jsx').then(module => ({ default: module.AIAssistantPage })));
const NotFoundPage = lazy(() => import('./features/common/NotFoundPage.jsx').then(module => ({ default: module.NotFoundPage })));
const PaymentCheckoutPage = lazy(() => import('./features/payment/pages/PaymentCheckoutPage.jsx').then(module => ({ default: module.PaymentCheckoutPage })));
const PaymentProcessingPage = lazy(() => import('./features/payment/pages/PaymentProcessingPage.jsx').then(module => ({ default: module.PaymentProcessingPage })));

// Operations & Mission Control
const OperationsDashboardPage = lazy(() => import('./features/operations/OperationsDashboardPage.jsx').then(module => ({ default: module.OperationsDashboardPage })));
const AdminDashboardPage = lazy(() => import('./features/admin/AdminDashboardPage.jsx').then(module => ({ default: module.AdminDashboardPage })));

// Auth Pages
const LoginPage = lazy(() => import('./features/auth/pages/LoginPage.jsx').then(module => ({ default: module.LoginPage })));
const RegisterPage = lazy(() => import('./features/auth/pages/RegisterPage.jsx').then(module => ({ default: module.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('./features/auth/pages/ForgotPasswordPage.jsx').then(module => ({ default: module.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('./features/auth/pages/ResetPasswordPage.jsx').then(module => ({ default: module.ResetPasswordPage })));
const VerifyEmailPage = lazy(() => import('./features/auth/pages/VerifyEmailPage.jsx').then(module => ({ default: module.VerifyEmailPage })));
const MfaChallengePage = lazy(() => import('./features/auth/pages/MfaChallengePage.jsx').then(module => ({ default: module.MfaChallengePage })));
const ActiveSessionsPage = lazy(() => import('./features/auth/pages/ActiveSessionsPage.jsx').then(module => ({ default: module.ActiveSessionsPage })));

/**
 * Route-change transition.
 *
 * Animates each page IN as it mounts. Deliberately does NOT animate the outgoing
 * page out, and so uses no `AnimatePresence`.
 *
 * WHY: an exit animation requires the outgoing subtree to keep rendering after
 * the router has already advanced. `<Outlet />` cannot do that — it re-resolves
 * against the live route context, so during the exit the old child would render
 * the *new* page (or nothing), and `mode="wait"` would hold the incoming page
 * back until that finished. That produced a navbar with a blank content area.
 *
 * Keying on the pathname still gives a fresh mount per route, so the entrance
 * animation plays on every navigation. Dropping only the exit keeps the
 * transition feeling responsive — and a route change is already a paint, so an
 * exit adds latency rather than polish.
 */
const AnimatedOutlet = () => {
  const location = useLocation();

  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DUR.base, ease: EASE_OUT }}
      className="flex-1 min-h-0 flex flex-col"
    >
      <Outlet />
    </motion.div>
  );
};

/**
 * Passenger Layout Shell
 * Includes top Navbar, main dynamic outlet, footer, floating AI button, and mobile bottom navigation.
 */
const PassengerLayout = () => {
  const location = useLocation();
  const { isSessionExpiredModalOpen, setIsSessionExpiredModalOpen } = useAuth();

  const isAICopilotView = location.pathname === '/ai-support';
  const isBookingOrPaymentFlow =
    location.pathname.startsWith('/booking') ||
    location.pathname.startsWith('/checkout') ||
    location.pathname.startsWith('/payments');

  return (
    <div className={`bg-[var(--background)] text-[var(--foreground)] flex flex-col ${
      isAICopilotView ? 'h-[100dvh] overflow-hidden' : 'min-h-screen'
    }`}>
      {/* Top Main Navigation */}
      <a href="#main-content" className="rc-skip-link">Skip to main content</a>
      <Navbar />

      {/* Main Content Area based on Active Route */}
      <main id="main-content" tabIndex={-1} className={`flex-1 min-h-0 flex flex-col ${
        isAICopilotView ? 'overflow-hidden' : (isBookingOrPaymentFlow ? 'pb-8 lg:pb-0' : 'pb-24 lg:pb-0')
      }`}>
        <div className={`flex-1 min-h-0 flex flex-col ${isAICopilotView ? 'h-full overflow-hidden' : ''}`}>
          <AnimatedOutlet />
        </div>

        {/* Global Footer (shown on full pages, omitted in full-screen AI chat) */}
        {!isAICopilotView && <Footer />}
      </main>

      {/* Global Drawers, Floating Action Buttons */}
      <NotificationDrawer />
      <FloatingAICopilotButton />
      <SessionExpiredModal
        isOpen={isSessionExpiredModalOpen}
        onClose={() => setIsSessionExpiredModalOpen(false)}
      />

      {/* Mobile Floating Bottom Navigation */}
      <MobileNav />
    </div>
  );
};

/**
 * Fullscreen Auth Layout Wrapper.
 *
 * Background and text colour come from theme tokens, so the auth flow follows
 * the user's light/dark choice instead of forcing a dark surface.
 */
const AuthLayoutWrapper = () => {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col">
      <AnimatedOutlet />
    </div>
  );
};

const MainAppContent = () => {
  return (
    <Routes>
      {/* Standalone Full-Screen Auth Pages & Aliases */}
      <Route element={<AuthLayoutWrapper />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signin" element={<Navigate to="/login" replace />} />
        <Route path="/sign-in" element={<Navigate to="/login" replace />} />

        <Route path="/register" element={<RegisterPage />} />
        <Route path="/signup" element={<Navigate to="/register" replace />} />
        <Route path="/sign-up" element={<Navigate to="/register" replace />} />

        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/mfa-challenge" element={<MfaChallengePage />} />

        {/* Protected Active Sessions & Security */}
        <Route
          path="/active-sessions"
          element={
            <ProtectedRoute>
              <ActiveSessionsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/sessions" element={<Navigate to="/active-sessions" replace />} />
        <Route path="/security" element={<Navigate to="/active-sessions" replace />} />
        <Route path="/devices" element={<Navigate to="/active-sessions" replace />} />
      </Route>

      {/* Railway Operations & Simulation Mission Control (RBAC Staff & Admin only) */}
      <Route
        path="/operations"
        element={
          <ProtectedRoute requiresOpsAccess>
            <OperationsDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/operations/:tabSlug"
        element={
          <ProtectedRoute requiresOpsAccess>
            <OperationsDashboardPage />
          </ProtectedRoute>
        }
      />
      {/* Admin & Operations Route Aliases */}
      <Route path="/admin" element={<ProtectedRoute requiresOpsAccess><AdminDashboardPage /></ProtectedRoute>} />
      <Route path="/admin/:tabSlug" element={<ProtectedRoute requiresOpsAccess><AdminDashboardPage /></ProtectedRoute>} />
      <Route path="/ops" element={<Navigate to="/operations" replace />} />
      <Route path="/ops/*" element={<Navigate to="/operations" replace />} />
      <Route path="/control-room" element={<Navigate to="/operations" replace />} />
      <Route path="/mission-control" element={<Navigate to="/operations" replace />} />
      <Route path="/dashboard" element={<Navigate to="/operations" replace />} />
      <Route path="/simulation" element={<Navigate to="/operations/sim-control" replace />} />

      {/* Main Passenger Portal Layout & Routes */}
      <Route element={<PassengerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/home" element={<Navigate to="/" replace />} />

        {/* Protected Train Search & Results */}
        <Route
          path="/search"
          element={
            <ProtectedRoute>
              <SearchResultsPage />
            </ProtectedRoute>
          }
        />

        {/* Protected Booking Flow & Ticket Confirmation */}
        <Route
          path="/booking"
          element={
            <ProtectedRoute>
              <BookingFlowPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/booking/payment"
          element={
            <ProtectedRoute>
              <PaymentCheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route path="/checkout" element={<Navigate to="/booking/payment" replace />} />
        <Route path="/payment" element={<Navigate to="/booking/payment" replace />} />
        <Route path="/passenger-details" element={<Navigate to="/booking" replace />} />

        {/* Reload-Safe Payment Processing & Verification Routes */}
        <Route
          path="/payments/:transactionId/processing"
          element={
            <ProtectedRoute>
              <PaymentProcessingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payments/:transactionId/status"
          element={
            <ProtectedRoute>
              <PaymentProcessingPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/confirmation"
          element={
            <ProtectedRoute>
              <ConfirmationPage />
            </ProtectedRoute>
          }
        />

        {/* Protected Passenger Trips & Tickets */}
        <Route
          path="/trips"
          element={
            <ProtectedRoute>
              <MyTripsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/my-trips" element={<Navigate to="/trips" replace />} />
        <Route path="/tickets" element={<Navigate to="/trips" replace />} />
        <Route path="/my-tickets" element={<Navigate to="/trips" replace />} />
        <Route path="/bookings" element={<Navigate to="/trips" replace />} />
        <Route path="/my-bookings" element={<Navigate to="/trips" replace />} />
        <Route path="/history" element={<Navigate to="/trips" replace />} />

        {/* Protected Passenger Profile & Account */}
        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route path="/profile" element={<Navigate to="/account" replace />} />
        <Route path="/my-account" element={<Navigate to="/account" replace />} />
        <Route path="/settings" element={<Navigate to="/account" replace />} />
        <Route path="/user" element={<Navigate to="/account" replace />} />
        <Route path="/kyc" element={<Navigate to="/account" replace />} />

        {/* Protected PNR Tracker */}
        <Route
          path="/pnr-status"
          element={
            <ProtectedRoute>
              <PNRStatusTracker />
            </ProtectedRoute>
          }
        />
        <Route path="/pnr" element={<Navigate to="/pnr-status" replace />} />
        <Route path="/pnr-tracker" element={<Navigate to="/pnr-status" replace />} />
        <Route path="/track" element={<Navigate to="/pnr-status" replace />} />

        {/* Protected AI Support Assistant (Canonical path: /ai-support) */}
        <Route
          path="/ai-support"
          element={
            <ProtectedRoute>
              <AIAssistantPage />
            </ProtectedRoute>
          }
        />
        <Route path="/ai-copilot" element={<Navigate to="/ai-support" replace />} />
        <Route path="/copilot" element={<Navigate to="/ai-support" replace />} />
        <Route path="/bot" element={<Navigate to="/ai-support" replace />} />
        <Route path="/ai" element={<Navigate to="/ai-support" replace />} />
        <Route path="/assistant" element={<Navigate to="/ai-support" replace />} />

        {/* Help & Support Center */}
        <Route path="/help" element={<HelpCenterPage />} />
        <Route path="/support" element={<Navigate to="/help" replace />} />
        <Route path="/refunds" element={<Navigate to="/help" replace />} />
        <Route path="/contact" element={<Navigate to="/help" replace />} />
        <Route path="/faq" element={<Navigate to="/help" replace />} />

        {/* 404 Catch-All for unknown paths */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};

export function App() {
  return (
    <BrowserRouter>
      {/*
        MotionConfig centralises two decisions:
        - `reducedMotion="user"` makes framer-motion itself honour the OS setting,
          so any component that forgot a guard still behaves correctly.
        - The default transition keeps ad-hoc `animate={{}}` calls on-brand.
      */}<MotionConfig
        reducedMotion="user"
        transition={{ duration: DUR.base, ease: EASE_OUT }}
      >
        <AuthProvider>
          <NotificationProvider>
            <BookingProvider>
              <UIProvider>

                  <RouteAnnouncer />
                  <ErrorBoundary>
                    <Suspense fallback={<RouteFallback />}>
                      <MainAppContent />
                    </Suspense>
                  </ErrorBoundary>
                  <ToastContainer />

              </UIProvider>
            </BookingProvider>
          </NotificationProvider>
        </AuthProvider>
      </MotionConfig>
    </BrowserRouter>
  );
}

export default App;
