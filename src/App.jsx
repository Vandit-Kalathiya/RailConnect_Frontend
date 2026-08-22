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
  const { isAdmin, isMfaRequired, mfaSessionToken, isSessionExpiredModalOpen, setIsSessionExpiredModalOpen } = useAuth();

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
    return (
      <div className="min-h-screen bg-[#060B13] flex flex-col">
        <ActiveSessionsPage />
        <ToastContainer />
      </div>
    );
  }

  // If in Operations / Simulation Control Room view, show Operations Dashboard
  if (currentView === 'OPERATIONS' || (currentView === 'ADMIN' && isAdmin)) {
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
