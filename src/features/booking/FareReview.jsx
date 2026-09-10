import React from 'react';
import { useBooking } from '../../context/BookingContext.jsx';
import { BOOKING_STEPS } from '../../constants/index.js';
import { JourneySummaryCard } from './components/JourneySummaryCard.jsx';
import { AllocationForecastCard } from './components/AllocationForecastCard.jsx';
import { SurgePricingCallout } from '../../components/booking/SurgePricingCallout.jsx';
import { BookingAddons } from './components/BookingAddons.jsx';
import { FareBreakdownSummary } from './components/FareBreakdownSummary.jsx';

export const FareReview = ({ onOpenPaymentModal }) => {
  const {
    selectedTrain,
    selectedClass,
    selectedCoach,
    passengers,
    searchParams,
    fareBreakdown,
    isFreeCancellationOpted,
    setIsFreeCancellationOpted,
    appliedCoupon,
    applyPromoCode,
    setCurrentStep
  } = useBooking();

  return (
    <div className="space-y-6">
      {/* 1. Journey Itinerary Summary */}
      <JourneySummaryCard
        selectedTrain={selectedTrain}
        selectedClass={selectedClass}
        selectedCoach={selectedCoach}
        passengers={passengers}
        searchParams={searchParams}
      />

      {/* 2. Intelligent Seat Allocation Forecast & Strategy Card */}
      <AllocationForecastCard />

      {/* 3. Dynamic Demand & Surge Pricing Intelligence */}
      <SurgePricingCallout
        trainId={selectedTrain?.trainNumber || selectedTrain?.id}
        travelClass={selectedClass}
        travelDate={searchParams?.journeyDate}
      />

      {/* 4. Value Addons & Free Cancellation Toggle */}
      <BookingAddons
        isFreeCancellationOpted={isFreeCancellationOpted}
        setIsFreeCancellationOpted={setIsFreeCancellationOpted}
        passengersCount={passengers.length}
      />

      {/* 5. Fare Breakdown, Coupon, and CTA */}
      <FareBreakdownSummary
        fareBreakdown={fareBreakdown}
        appliedCoupon={appliedCoupon}
        applyPromoCode={applyPromoCode}
        onOpenPaymentModal={onOpenPaymentModal}
        onBackStep={() => setCurrentStep(BOOKING_STEPS.PASSENGER_DETAILS)}
      />
    </div>
  );
};

export default FareReview;
