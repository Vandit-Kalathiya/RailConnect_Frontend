import React, { createContext, useContext, useState, useEffect } from 'react';
import { BOOKING_STEPS } from '../constants/index.js';
import { bookingService } from '../services/api/bookingService.js';
import { MOCK_TRAINS } from '../data/mockData.js';

const BookingContext = createContext(null);

export const BookingProvider = ({ children }) => {
  const [currentStep, setCurrentStep] = useState(BOOKING_STEPS.SEARCH);
  
  // Search parameters
  const [searchParams, setSearchParams] = useState({
    fromStation: { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad' },
    toStation: { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai' },
    journeyDate: '2026-08-22',
    travelClass: 'ALL',
    quota: 'GN',
    passengersCount: 1
  });

  // Selected Booking Details
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [selectedClass, setSelectedClass] = useState('3A');
  const [selectedCoach, setSelectedCoach] = useState('B1');
  const [selectedSeats, setSelectedSeats] = useState([]); // [{ coach, seatNumber, berthType }]
  
  // Passengers for this booking
  const [passengers, setPassengers] = useState([
    {
      id: 'p-1',
      name: '',
      age: '',
      gender: 'MALE',
      berthPreference: 'LOWER',
      foodPreference: 'VEG',
      idType: 'AADHAAR',
      idNumber: ''
    }
  ]);

  // Seat Hold Timer (10 minutes = 600 seconds)
  const [seatHoldTime, setSeatHoldTime] = useState(600);
  const [isHoldActive, setIsHoldActive] = useState(false);

  // Confirmed booking payload
  const [lastConfirmedBooking, setLastConfirmedBooking] = useState(null);

  // Failed payment recovery state
  const [paymentError, setPaymentError] = useState(null);

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentStage, setPaymentStage] = useState('');
  const [isFreeCancellationOpted, setIsFreeCancellationOpted] = useState(true);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  useEffect(() => {
    let interval = null;
    if (isHoldActive && seatHoldTime > 0) {
      interval = setInterval(() => {
        setSeatHoldTime((prev) => {
          if (prev <= 1) {
            setIsHoldActive(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (seatHoldTime === 0) {
      setIsHoldActive(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isHoldActive, seatHoldTime]);

  const startSeatHold = () => {
    setSeatHoldTime(600);
    setIsHoldActive(true);
  };

  const formatSeatHoldTime = () => {
    const mins = Math.floor(seatHoldTime / 60);
    const secs = seatHoldTime % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isHoldExpiringSoon = seatHoldTime > 0 && seatHoldTime <= 120;
  const isHoldExpired = seatHoldTime === 0;

  const selectTrainForBooking = (train, travelClass = '3A') => {
    setSelectedTrain(train);
    setSelectedClass(travelClass);
    
    // Choose appropriate default coach
    const defaultCoach = (train.coaches && train.coaches.find((c) => c.travelClass === travelClass)) 
      ? train.coaches.find((c) => c.travelClass === travelClass).coachId 
      : (travelClass === 'CC' || travelClass === 'EC') ? 'C1' : 'B1';
      
    setSelectedCoach(defaultCoach);
    setSelectedSeats([]);
    startSeatHold();
    setCurrentStep(BOOKING_STEPS.SEAT_SELECTION);
  };

  const toggleSeatSelection = (coach, seatNumber, berthType) => {
    setSelectedSeats((prev) => {
      const exists = prev.some((s) => s.coach === coach && s.seatNumber === seatNumber);
      if (exists) {
        return prev.filter((s) => !(s.coach === coach && s.seatNumber === seatNumber));
      } else {
        if (prev.length >= passengers.length) {
          // Replace or shift
          return [...prev.slice(1), { coach, seatNumber, berthType }];
        }
        return [...prev, { coach, seatNumber, berthType }];
      }
    });
  };

  const autoSelectAdjacentBerths = () => {
    if (!selectedTrain) return;
    const coach = selectedTrain.coaches?.find((c) => c.coachId === selectedCoach) || selectedTrain.coaches?.[0];
    if (!coach) return;
    const openSeats = coach.seats.filter((s) => s.isAvailable);
    const required = passengers.length || 1;
    const chosen = openSeats.slice(0, required).map((s) => ({
      coach: coach.coachId,
      seatNumber: s.seatNumber,
      berthType: s.berthType
    }));
    setSelectedSeats(chosen);
  };

  const autofillFromSaved = (savedPassenger) => {
    setPassengers((prev) => {
      // If empty first passenger, replace it
      if (prev.length === 1 && !prev[0].name) {
        return [{
          id: `p-${Date.now()}`,
          name: savedPassenger.name,
          age: savedPassenger.age,
          gender: savedPassenger.gender,
          berthPreference: savedPassenger.berthPreference,
          foodPreference: savedPassenger.foodPreference,
          idType: savedPassenger.idType,
          idNumber: savedPassenger.idNumber
        }];
      }
      return [
        ...prev,
        {
          id: `p-${Date.now()}`,
          name: savedPassenger.name,
          age: savedPassenger.age,
          gender: savedPassenger.gender,
          berthPreference: savedPassenger.berthPreference,
          foodPreference: savedPassenger.foodPreference,
          idType: savedPassenger.idType,
          idNumber: savedPassenger.idNumber
        }
      ];
    });
  };

  const updatePassenger = (id, field, value) => {
    setPassengers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const addPassenger = () => {
    if (passengers.length >= 6) return;
    setPassengers((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}`,
        name: '',
        age: '',
        gender: 'MALE',
        berthPreference: 'LOWER',
        foodPreference: 'VEG',
        idType: 'AADHAAR',
        idNumber: ''
      }
    ]);
  };

  const removePassenger = (id) => {
    if (passengers.length <= 1) return;
    setPassengers((prev) => prev.filter((p) => p.id !== id));
  };

  const getFareBreakdown = () => {
    const baseTrain = selectedTrain || MOCK_TRAINS[0];
    const base = bookingService.calculateFareBreakdown(
      baseTrain,
      selectedClass,
      passengers.length,
      searchParams.quota
    );
    if (!isFreeCancellationOpted) {
      base.totalFare = Math.max(0, base.totalFare - base.cancellationFee);
      base.cancellationFee = 0;
    }
    if (appliedCoupon) {
      base.discount = appliedCoupon.discount;
      base.totalFare = Math.max(0, base.totalFare - base.discount);
    }
    return base;
  };

  const fareBreakdown = getFareBreakdown();

  const applyPromoCode = (code) => {
    if (code === 'RAILFIRST' || code === 'FESTIVE50') {
      const coupon = { code, discount: 150 };
      setAppliedCoupon(coupon);
      return { success: true, discount: 150 };
    }
    return { success: false, message: 'Invalid promo code. Try RAILFIRST' };
  };

  const processPayment = async (method) => {
    setIsProcessingPayment(true);
    setPaymentStage('Initiating Secure 256-Bit Payment Gateway...');
    
    await new Promise((r) => setTimeout(r, 600));
    setPaymentStage('Authorizing with Banking Gateway...');
    
    await new Promise((r) => setTimeout(r, 700));
    setPaymentStage('Generating Indian Railways PNR with PRS Network...');
    
    await new Promise((r) => setTimeout(r, 600));

    try {
      const res = await bookingService.createBooking({
        train: selectedTrain || MOCK_TRAINS[0],
        travelClass: selectedClass,
        journeyDate: searchParams.journeyDate,
        passengers: passengers.map((p, i) => ({
          ...p,
          allocatedSeat: selectedSeats[i] || {
            coach: selectedCoach || 'B1',
            seatNumber: 21 + i,
            berthType: 'LOWER'
          }
        })),
        fareBreakdown,
        paymentMethod: method
      });

      const confirmedData = res.data || res;
      setLastConfirmedBooking(confirmedData);
      setIsProcessingPayment(false);
      setCurrentStep(BOOKING_STEPS.CONFIRMED);
      return confirmedData;
    } catch (err) {
      setIsProcessingPayment(false);
      setPaymentError({
        message: 'Payment gateway timeout before bank authorization completed.',
        paymentId: `TXN-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
        amount: fareBreakdown.totalFare
      });
      setCurrentStep(BOOKING_STEPS.PAYMENT_FAILED);
      throw err;
    }
  };

  const resetBookingFlow = () => {
    setCurrentStep(BOOKING_STEPS.SEARCH);
    setSelectedTrain(null);
    setSelectedSeats([]);
    setIsHoldActive(false);
    setPaymentError(null);
    setAppliedCoupon(null);
  };

  return (
    <BookingContext.Provider
      value={{
        currentStep,
        setCurrentStep,
        searchParams,
        setSearchParams,
        selectedTrain,
        setSelectedTrain,
        selectedClass,
        setSelectedClass,
        selectedCoach,
        setSelectedCoach,
        selectedSeats,
        setSelectedSeats,
        toggleSeatSelection,
        autoSelectAdjacentBerths,
        autofillFromSaved,
        passengers,
        setPassengers,
        updatePassenger,
        addPassenger,
        removePassenger,
        seatHoldTime,
        isHoldActive,
        startSeatHold,
        formatSeatHoldTime,
        isHoldExpiringSoon,
        isHoldExpired,
        lastConfirmedBooking,
        setLastConfirmedBooking,
        paymentError,
        setPaymentError,
        paymentMethod,
        setPaymentMethod,
        isProcessingPayment,
        paymentStage,
        processPayment,
        fareBreakdown,
        getFareBreakdown,
        isFreeCancellationOpted,
        setIsFreeCancellationOpted,
        appliedCoupon,
        applyPromoCode,
        selectTrainForBooking,
        resetBookingFlow
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) throw new Error('useBooking must be used within a BookingProvider');
  return context;
};
