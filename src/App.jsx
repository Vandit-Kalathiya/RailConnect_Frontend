import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { NotificationProvider } from './context/NotificationContext.jsx';
import { BookingProvider, useBooking } from './context/BookingContext.jsx';
import { UIProvider, useUI } from './context/UIContext.jsx';

import { Navbar } from './components/navigation/Navbar.jsx';
import { MobileNav } from './components/navigation/MobileNav.jsx';
import { NotificationDrawer } from './components/navigation/NotificationDrawer.jsx';
import { ToastContainer } from './components/ui/ToastContainer.jsx';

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

import { Footer } from './components/layout/Footer.jsx';

import { BOOKING_STEPS } from './constants/index.js';

const MainAppContent = () => {
  const { currentView } = useUI();
  const { currentStep } = useBooking();
  const { isAdmin } = useAuth();

  // If in Admin Mode, show Admin Command Suite
  if (currentView === 'ADMIN' && isAdmin) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col">
        <AdminDashboardPage />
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
    <div className={`bg-[#F8FAFC] text-slate-900 flex flex-col selection:bg-blue-100 selection:text-blue-900 ${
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
              {currentView === 'MY_TRIPS' && <MyTripsPage />}
              {currentView === 'PNR_STATUS' && <PNRStatusTracker />}
              {currentView === 'AI_COPILOT' && <AIAssistantPage />}
              {currentView === 'ACCOUNT' && <ProfilePage />}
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
            <MainAppContent />
          </UIProvider>
        </BookingProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
