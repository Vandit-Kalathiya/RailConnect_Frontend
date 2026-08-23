import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { NotificationProvider } from './context/NotificationContext.jsx';
import { BookingProvider, useBooking } from './context/BookingContext.jsx';
import { UIProvider, useUI } from './context/UIContext.jsx';

import { Navbar } from './components/navigation/Navbar.jsx';
import { MobileNav } from './components/navigation/MobileNav.jsx';
import { NotificationDrawer } from './components/navigation/NotificationDrawer.jsx';
import { ToastContainer } from './components/ui/ToastContainer.jsx';

import { SimulationProvider } from './context/SimulationContext.jsx';
import { OperationsDashboardPage } from './features/operations/OperationsDashboardPage.jsx';

import { HomePage } from './features/home/HomePage.jsx';
import { SearchResultsPage } from './features/search/SearchResultsPage.jsx';
import { BookingFlowPage } from './features/booking/BookingFlowPage.jsx';
import { ConfirmationPage } from './features/trips/ConfirmationPage.jsx';
import { MyTripsPage } from './features/trips/MyTripsPage.jsx';
import { PNRStatusTracker } from './features/trips/PNRStatusTracker.jsx';
import { ProfilePage } from './features/account/ProfilePage.jsx';
import { AdminDashboardPage } from './features/admin/AdminDashboardPage.jsx';
import { HelpCenterPage } from './features/support/HelpCenterPage.jsx';
import { AIAssistantPage } from './features/ai/AIAssistantPage.jsx';

// Authentication Pages
import { LoginPage } from './features/auth/pages/LoginPage.jsx';
import { RegisterPage } from './features/auth/pages/RegisterPage.jsx';
import { ForgotPasswordPage } from './features/auth/pages/ForgotPasswordPage.jsx';
import { ResetPasswordPage } from './features/auth/pages/ResetPasswordPage.jsx';
import { VerifyEmailPage } from './features/auth/pages/VerifyEmailPage.jsx';
import { MfaChallengePage } from './features/auth/pages/MfaChallengePage.jsx';
import { ActiveSessionsPage } from './features/auth/pages/ActiveSessionsPage.jsx';
import { ProtectedRoute } from './features/auth/components/ProtectedRoute.jsx';
import { SessionExpiredModal } from './features/auth/components/SessionExpiredModal.jsx';

import { Footer } from './components/layout/Footer.jsx';

import { BOOKING_STEPS } from './constants/index.js';

const MainAppContent = () => {
  const { currentView } = useUI();
  const { currentStep } = useBooking();
  const { user, isAuthenticated, isAdmin, canAccessOps, isMfaRequired, mfaSessionToken, isSessionExpiredModalOpen, setIsSessionExpiredModalOpen } = useAuth();

  // If MFA is required during authentication flow, render MFA Challenge screen
  if (isMfaRequired && mfaSessionToken) {
    return (
      <div className="min-h-screen bg-[#060B13] flex flex-col">
        <MfaChallengePage mfaSessionToken={mfaSessionToken} />
        <ToastContainer />
      </div>
    );
  }

  // Standalone Auth Pages (Full Screen Layouts)
  if (currentView === 'LOGIN') {
    return (
      <div className="min-h-screen bg-[#060B13] flex flex-col">
        <LoginPage />
        <ToastContainer />
      </div>
    );
  }

  if (currentView === 'REGISTER') {
    return (
      <div className="min-h-screen bg-[#060B13] flex flex-col">
        <RegisterPage />
        <ToastContainer />
      </div>
    );
  }

  if (currentView === 'FORGOT_PASSWORD') {
    return (
      <div className="min-h-screen bg-[#060B13] flex flex-col">
        <ForgotPasswordPage />
        <ToastContainer />
      </div>
    );
  }

  if (currentView === 'RESET_PASSWORD') {
    return (
      <div className="min-h-screen bg-[#060B13] flex flex-col">
        <ResetPasswordPage />
        <ToastContainer />
      </div>
    );
  }

  if (currentView === 'VERIFY_EMAIL') {
    return (
      <div className="min-h-screen bg-[#060B13] flex flex-col">
        <VerifyEmailPage />
        <ToastContainer />
      </div>
    );
  }

  if (currentView === 'MFA_CHALLENGE') {
    return (
      <div className="min-h-screen bg-[#060B13] flex flex-col">
        <MfaChallengePage mfaSessionToken={mfaSessionToken || 'demo_mfa_token'} />
        <ToastContainer />
      </div>
    );
  }

  if (currentView === 'ACTIVE_SESSIONS') {
    if (!isAuthenticated) {
      return (
        <div className="min-h-screen bg-[#060B13] flex flex-col">
          <LoginPage returnUrl="ACTIVE_SESSIONS" />
          <ToastContainer />
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-[#060B13] flex flex-col">
        <ActiveSessionsPage />
        <ToastContainer />
      </div>
    );
  }

  // Operations Control Room — Allowed: ROLE_ADMIN, ROLE_OPERATOR, ROLE_DISPATCHER, ROLE_ANALYST
  if (currentView === 'OPERATIONS' || currentView === 'ADMIN') {
    if (!isAuthenticated) {
      return (
        <div className="min-h-screen bg-[#060B13] flex flex-col">
          <LoginPage returnUrl="OPERATIONS" />
          <ToastContainer />
        </div>
      );
    }
    if (!canAccessOps) {
      return (
        <div className="min-h-screen bg-[#060B13] flex flex-col items-center justify-center p-8 font-sans">
          <div className="max-w-md w-full text-center space-y-5 animate-fade-in">
            <div className="w-20 h-20 rounded-3xl bg-rose-500/10 border border-rose-500/30 text-rose-400 mx-auto flex items-center justify-center shadow-lg shadow-rose-950/30">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-extrabold text-white">Operational Clearance Required</h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                The <span className="text-blue-400 font-bold">Operations Control Room</span> requires <span className="font-mono text-amber-400 font-semibold">ROLE_ADMIN</span>, <span className="font-mono text-amber-400 font-semibold">ROLE_OPERATOR</span>, <span className="font-mono text-amber-400 font-semibold">ROLE_DISPATCHER</span>, or <span className="font-mono text-amber-400 font-semibold">ROLE_ANALYST</span> credentials.
                <br />Your passenger account does not have operational clearance.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => window.history.back()}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-sm transition-all cursor-pointer"
              >
                ← Return to Passenger Portal
              </button>
            </div>
            <p className="text-xs text-slate-600 font-mono">Current Account Role: {user?.role || 'ROLE_USER'}</p>
          </div>
          <ToastContainer />
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-[#060B13] flex flex-col">
        <OperationsDashboardPage />
        <NotificationDrawer />
        <ToastContainer />
      </div>
    );
  }

  // If currently in active booking flow (Seat selection, Passenger details, Fare review, Payment, Failed)
  const isBookingFlowActive =
    currentStep === BOOKING_STEPS.SEAT_SELECTION ||
    currentStep === BOOKING_STEPS.PASSENGER_DETAILS ||
    currentStep === BOOKING_STEPS.FARE_REVIEW ||
    currentStep === BOOKING_STEPS.PAYMENT ||
    currentStep === BOOKING_STEPS.PAYMENT_FAILED;

  const isAICopilotView = currentView === 'AI_COPILOT' && !isBookingFlowActive && currentStep !== BOOKING_STEPS.CONFIRMED;

  return (
    <div className={`bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col selection:bg-blue-100 selection:text-blue-900 dark:selection:bg-blue-900 dark:selection:text-blue-100 transition-colors ${
      isAICopilotView ? 'h-[100dvh] overflow-hidden' : 'min-h-screen'
    }`}>
      {/* Top Main Navigation */}
      <Navbar />

      {/* Main Content Area based on View & Booking State */}
      <main className={`flex-1 min-h-0 flex flex-col ${
        isAICopilotView ? 'overflow-hidden' : 'pb-16 md:pb-0 overflow-y-auto'
      }`}>
        <div className={`flex-1 min-h-0 flex flex-col ${isAICopilotView ? 'h-full overflow-hidden' : ''}`}>
          {currentStep === BOOKING_STEPS.CONFIRMED ? (
            <ConfirmationPage />
          ) : isBookingFlowActive ? (
            <BookingFlowPage />
          ) : (
            <>
              {currentView === 'HOME' && <HomePage />}
              {currentView === 'SEARCH_RESULTS' && <SearchResultsPage />}
              {currentView === 'MY_TRIPS' && (
                <ProtectedRoute>
                  <MyTripsPage />
                </ProtectedRoute>
              )}
              {currentView === 'PNR_STATUS' && <PNRStatusTracker />}
              {currentView === 'AI_COPILOT' && <AIAssistantPage />}
              {currentView === 'ACCOUNT' && (
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              )}
              {currentView === 'HELP' && <HelpCenterPage />}
            </>
          )}
        </div>

        {/* Global Footer (shown on full pages, not in full-screen AI copilot) */}
        {!isAICopilotView && <Footer />}
      </main>

      {/* Global Drawers & Toasts */}
      <NotificationDrawer />
      <ToastContainer />
      <SessionExpiredModal
        isOpen={isSessionExpiredModalOpen}
        onClose={() => setIsSessionExpiredModalOpen(false)}
      />

      {/* Mobile Floating Bottom Bar */}
      <MobileNav />
    </div>
  );
};

export function App() {
  return (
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
  );
}

export default App;
