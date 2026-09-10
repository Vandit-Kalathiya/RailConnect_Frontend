import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom';

// Providers
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { NotificationProvider } from './context/NotificationContext.jsx';
import { BookingProvider } from './context/BookingContext.jsx';
import { UIProvider } from './context/UIContext.jsx';
import { SimulationProvider } from './context/SimulationContext.jsx';

// Core Navigation & Layout Shell
import { Navbar } from './components/navigation/Navbar.jsx';
import { MobileNav } from './components/navigation/MobileNav.jsx';
import { NotificationDrawer } from './components/navigation/NotificationDrawer.jsx';
import { FloatingAICopilotButton } from './components/navigation/FloatingAICopilotButton.jsx';
import { ToastContainer } from './components/ui/ToastContainer.jsx';
import { Footer } from './components/layout/Footer.jsx';
import { SessionExpiredModal } from './features/auth/components/SessionExpiredModal.jsx';
import { ProtectedRoute } from './features/auth/components/ProtectedRoute.jsx';

// Passenger Portal Pages
import { HomePage } from './features/home/HomePage.jsx';
import { SearchResultsPage } from './features/search/SearchResultsPage.jsx';
import { BookingFlowPage } from './features/booking/BookingFlowPage.jsx';
import { ConfirmationPage } from './features/trips/ConfirmationPage.jsx';
import { MyTripsPage } from './features/trips/MyTripsPage.jsx';
import { PNRStatusTracker } from './features/trips/PNRStatusTracker.jsx';
import { ProfilePage } from './features/account/ProfilePage.jsx';
import { HelpCenterPage } from './features/support/HelpCenterPage.jsx';
import { AIAssistantPage } from './features/ai/AIAssistantPage.jsx';
import { NotFoundPage } from './features/common/NotFoundPage.jsx';

// Operations & Mission Control
import { OperationsDashboardPage } from './features/operations/OperationsDashboardPage.jsx';

// Auth Pages
import { LoginPage } from './features/auth/pages/LoginPage.jsx';
import { RegisterPage } from './features/auth/pages/RegisterPage.jsx';
import { ForgotPasswordPage } from './features/auth/pages/ForgotPasswordPage.jsx';
import { ResetPasswordPage } from './features/auth/pages/ResetPasswordPage.jsx';
import { VerifyEmailPage } from './features/auth/pages/VerifyEmailPage.jsx';
import { MfaChallengePage } from './features/auth/pages/MfaChallengePage.jsx';
import { ActiveSessionsPage } from './features/auth/pages/ActiveSessionsPage.jsx';

/**
 * Passenger Layout Shell
 * Includes top Navbar, main dynamic outlet, footer, floating AI button, and mobile bottom navigation.
 */
const PassengerLayout = () => {
  const location = useLocation();
  const { isSessionExpiredModalOpen, setIsSessionExpiredModalOpen } = useAuth();
  
  const isAICopilotView = location.pathname === '/ai-support';

  return (
    <div className={`bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col selection:bg-blue-100 selection:text-blue-900 dark:selection:bg-blue-900 dark:selection:text-blue-100 transition-colors ${
      isAICopilotView ? 'h-[100dvh] overflow-hidden' : 'min-h-screen'
    }`}>
      {/* Top Main Navigation */}
      <Navbar />

      {/* Main Content Area based on Active Route */}
      <main className={`flex-1 min-h-0 flex flex-col ${
        isAICopilotView ? 'overflow-hidden' : 'pb-16 md:pb-0 overflow-y-auto'
      }`}>
        <div className={`flex-1 min-h-0 flex flex-col ${isAICopilotView ? 'h-full overflow-hidden' : ''}`}>
          <Outlet />
        </div>

        {/* Global Footer (shown on full pages, omitted in full-screen AI chat) */}
        {!isAICopilotView && <Footer />}
      </main>

      {/* Global Drawers, Floating Action Buttons & Toasts */}
      <NotificationDrawer />
      <FloatingAICopilotButton />
      <ToastContainer />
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
 * Fullscreen Auth Layout Wrapper
 */
const AuthLayoutWrapper = () => {
  return (
    <div className="min-h-screen bg-[#060B13] flex flex-col">
      <Outlet />
      <ToastContainer />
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
      <Route path="/admin" element={<Navigate to="/operations" replace />} />
      <Route path="/admin/*" element={<Navigate to="/operations" replace />} />
      <Route path="/ops" element={<Navigate to="/operations" replace />} />
      <Route path="/ops/*" element={<Navigate to="/operations" replace />} />
      <Route path="/control-room" element={<Navigate to="/operations" replace />} />
      <Route path="/mission-control" element={<Navigate to="/operations" replace />} />
      <Route path="/dashboard" element={<Navigate to="/operations" replace />} />
      <Route path="/simulation" element={<Navigate to="/operations/simulation" replace />} />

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
        <Route path="/checkout" element={<Navigate to="/booking" replace />} />
        <Route path="/payment" element={<Navigate to="/booking" replace />} />
        <Route path="/passenger-details" element={<Navigate to="/booking" replace />} />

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
      <AuthProvider>
        <NotificationProvider>
          <BookingProvider>
            <UIProvider>
              <SimulationProvider>
                <MainAppContent />
              </SimulationProvider>
            </UIProvider>
          </BookingProvider>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
