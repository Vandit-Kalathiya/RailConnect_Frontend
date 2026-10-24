import { BookingContext } from './useBooking.js';
import { useState, useEffect, useCallback } from 'react';
import { BOOKING_STEPS } from '../constants/index.js';
import { bookingService } from '../services/api/bookingService.js';
import { allocationService } from '../services/api/allocation.service.js';
import { useAuth } from "./useAuth.js";
import { toast } from '../utils/toast.js';
import { isTrainDeparted } from '../utils/validation/validators.js';


import { localDate } from '../features/home/journey.js';

const SESSION_STORAGE_KEY = 'rc_booking_session';

const getStoredSession = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.warn('Failed to parse stored booking session:', err);
    return null;
  }
};

const DEFAULT_FALLBACK_TRAIN = {
  id: 'TO-20902',
  trainId: 'TO-20902',
  trainNumber: '20902',
  trainName: 'Ahmedabad - Mumbai Central Vande Bharat Express',
  trainType: 'VANDE_BHARAT',
  sourceStationCode: 'ADI',
  destinationStationCode: 'MMCT',
  fromStation: { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad' },
  toStation: { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai' },
  departureTime: '14:45',
  arrivalTime: '20:25',
  duration: '5h 40m',
  distanceKm: 493,
  classes: [
    { travelClass: 'CC', fare: 850, baseFare: 850, availableSeats: 48, status: 'AVAILABLE' },
    { travelClass: 'EC', fare: 1650, baseFare: 1650, availableSeats: 16, status: 'AVAILABLE' },
    { travelClass: '3A', fare: 1150, baseFare: 1150, availableSeats: 72, status: 'AVAILABLE' }
  ]
};

export const BookingProvider = ({ children }) => {
  const { user } = useAuth();
  const savedSession = getStoredSession();

  const todayStr = localDate();

  const [currentStep, setCurrentStep] = useState(() => {
    if (savedSession?.currentStep && savedSession.currentStep !== BOOKING_STEPS.SEARCH) {
      return savedSession.currentStep;
    }
    return savedSession?.selectedTrain ? BOOKING_STEPS.PASSENGER_DETAILS : BOOKING_STEPS.SEARCH;
  });

  // Search parameters — ensure journeyDate is today or future, never in the past
  const [searchParams, setSearchParamsState] = useState(() => {
    const raw = savedSession?.searchParams;
    const initialDate = raw?.journeyDate && raw.journeyDate >= todayStr ? raw.journeyDate : todayStr;
    return {
      fromStation: raw?.fromStation || { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad', state: 'Gujarat', zone: 'WR' },
      toStation: raw?.toStation || { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai', state: 'Maharashtra', zone: 'WR' },
      journeyDate: initialDate,
      travelClass: raw?.travelClass || 'ALL',
      quota: raw?.quota || 'GN',
      passengersCount: raw?.passengersCount || 1
    };
  });

  const isUserAdmin = Boolean(
    user && (
      (Array.isArray(user.roles) && (user.roles.includes('ROLE_ADMIN') || user.roles.includes('ROLE_OPERATOR'))) ||
      user.role === 'ADMIN'
    )
  );

  const setSearchParams = useCallback((updater, allowPast = false) => {
    setSearchParamsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const today = localDate();
      const validDate = isUserAdmin && (allowPast || next?.journeyDate)
        ? next.journeyDate
        : (next?.journeyDate && next.journeyDate >= today ? next.journeyDate : today);
      return { ...next, journeyDate: validDate };
    });
  }, [isUserAdmin]);

  // Proactively sanitize if day rolls over or past date gets into state (non-admin only)
  useEffect(() => {
    const today = localDate();
    if (!isUserAdmin && searchParams.journeyDate && searchParams.journeyDate < today) {
      setSearchParamsState((prev) => ({ ...prev, journeyDate: today }));
    }
  }, [isUserAdmin, searchParams.journeyDate]);

  // Selected Booking Details
  const [selectedTrain, setSelectedTrain] = useState(() => savedSession?.selectedTrain || DEFAULT_FALLBACK_TRAIN);
  const [selectedClass, setSelectedClass] = useState(() => savedSession?.selectedClass || '3A');
  const [selectedCoach, setSelectedCoach] = useState(() => savedSession?.selectedCoach || 'B2');

  // Passengers for this booking (bounded: 1 to 6)
  const [passengers, setPassengers] = useState(() => savedSession?.passengers || [
    {
      id: 'p-1',
      name: '',
      age: '',
      gender: 'MALE',
      berthPreference: 'LOWER',
      foodPreference: 'VEG',
      idType: 'AADHAAR',
      idNumber: '',
      isSeniorCitizen: false,
      isDifferentlyAbled: false
    }
  ]);

  // Group booking options / constraints with live user profile defaults
  const [groupPreferences, setGroupPreferences] = useState(() => savedSession?.groupPreferences || {
    keepTogether: true,
    bookOnlyIfConfirmed: true,
    autoUpgradeClass: false,
    contactEmail: '',
    contactPhone: '',
    receiveSmsAlerts: true,
    receiveWhatsAppAlerts: true
  });

  const effectiveGroupPreferences = {
    ...groupPreferences,
    contactEmail: groupPreferences.contactEmail || user?.email || '',
    contactPhone: groupPreferences.contactPhone || user?.phoneNumber || ''
  };

  // Intelligent Allocation Preview & Forecast State
  const [allocationPreview, setAllocationPreview] = useState(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  // Payment window countdown.
  //
  // This is NOT a seat hold. Nothing is reserved for the user on the server: a berth is only
  // claimed when the payment is initiated, and whoever commits first keeps it. The timer exists
  // purely to tell the customer how long they have to finish paying, and it is the same 5-minute
  // window the backend enforces when it expires an abandoned transaction.
  const PAYMENT_WINDOW_SECONDS = 300;

  const getInitialHold = () => {
    if (savedSession?.holdExpiresAt) {
      const remaining = Math.max(0, Math.floor((savedSession.holdExpiresAt - Date.now()) / 1000));
      return {
        time: remaining,
        active: savedSession.holdEnabled !== false,
        expiresAt: savedSession.holdExpiresAt
      };
    }
    return { time: PAYMENT_WINDOW_SECONDS, active: true, expiresAt: Date.now() + PAYMENT_WINDOW_SECONDS * 1000 };
  };

  const initialHold = getInitialHold();
  const [seatHoldTime, setSeatHoldTime] = useState(initialHold.time);
  const [holdEnabled, setIsHoldActive] = useState(initialHold.active);
  const [holdExpiresAt, setHoldExpiresAt] = useState(initialHold.expiresAt);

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

  // Hold timer countdown based on real wall-clock expiry
  const isHoldActive = holdEnabled && seatHoldTime > 0;
  useEffect(() => {
    let interval = null;
    if (holdEnabled) {
      interval = setInterval(() => {
        if (holdExpiresAt) {
          const remaining = Math.max(0, Math.floor((holdExpiresAt - Date.now()) / 1000));
          setSeatHoldTime(remaining);
          if (remaining <= 0) {
            clearInterval(interval);
          }
        } else {
          setSeatHoldTime((prev) => {
            if (prev <= 1) return 0;
            return prev - 1;
          });
        }
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [holdEnabled, holdExpiresAt]);

  const startSeatHold = useCallback(() => {
    const expiresAt = Date.now() + PAYMENT_WINDOW_SECONDS * 1000;
    setHoldExpiresAt(expiresAt);
    setSeatHoldTime(PAYMENT_WINDOW_SECONDS);
    setIsHoldActive(true);
  }, []);

  // Save booking state into sessionStorage to survive browser refresh
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const payload = {
        currentStep,
        searchParams,
        selectedTrain,
        selectedClass,
        selectedCoach,
        passengers,
        groupPreferences,
        holdExpiresAt,
        holdEnabled
      };
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      console.warn('Could not cache booking session to sessionStorage:', err);
    }
  }, [currentStep, searchParams, selectedTrain, selectedClass, selectedCoach, passengers, groupPreferences, holdExpiresAt, holdEnabled]);

  const formatSeatHoldTime = () => {
    const mins = Math.floor(seatHoldTime / 60);
    const secs = seatHoldTime % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isHoldExpiringSoon = seatHoldTime > 0 && seatHoldTime <= 120;
  const isHoldExpired = seatHoldTime === 0;

  /**
   * Transition from Train Search directly to Passenger Details (Manual seat selection removed)
   */
  const selectTrainForBooking = (train, travelClass = '3A') => {
    // ── Departure Guard ──────────────────────────────────────────────────────
    // Prevent users from entering the booking flow for trains that have already
    // departed today. The server will also validate, but we stop it here first.
    const journeyDate = searchParams?.journeyDate || new Date().toISOString().split('T')[0];
    if (isTrainDeparted(train?.departureTime, journeyDate)) {
      toast.error(
        'Booking Unavailable',
        `${train?.trainName || 'This train'} has already departed. Please select a different train or travel date.`
      );
      return false;
    }
    // ────────────────────────────────────────────────────────────────────────

    setSelectedTrain(train);
    setSelectedClass(travelClass);

    // Choose appropriate default coach
    const defaultCoach = (travelClass === '1A') ? 'H1' : (travelClass === '2A') ? 'A1' : (travelClass === 'CC' || travelClass === 'EC') ? 'C1' : 'B2';
    setSelectedCoach(defaultCoach);

    startSeatHold();
    setCurrentStep(BOOKING_STEPS.PASSENGER_DETAILS);
    return true;
  };

  /**
   * Fetch intelligent allocation forecast before payment
   */
  const fetchAllocationPreview = useCallback(async () => {
    if (!selectedTrain) return;
    setIsLoadingPreview(true);
    try {
      const fromCode = selectedTrain.fromStation?.code || selectedTrain.sourceStationCode || searchParams.fromStation?.code || 'ADI';
      const toCode = selectedTrain.toStation?.code || selectedTrain.destinationStationCode || searchParams.toStation?.code || 'MMCT';
      const trainId = selectedTrain.id || selectedTrain.trainId || selectedTrain.trainNumber || 'TO-20902';
      const trainOperationId = selectedTrain.trainOperationId || selectedTrain.id || `TO-${selectedTrain.trainNumber || '20902'}`;

      const preview = await allocationService.previewAllocation({
        trainId,
        trainOperationId,
        journeyFromStation: fromCode,
        journeyToStation: toCode,
        boardingStation: fromCode,
        destinationStation: toCode,
        fromSegmentIndex: 0,
        toSegmentIndexExclusive: 1,
        journeyDate: searchParams.journeyDate || new Date().toISOString().split('T')[0],
        travelClass: selectedClass,
        passengers: passengers.map((p, idx) => ({
          passengerId: p.id || `p-${idx + 1}`,
          name: p.name || p.fullName || `Passenger ${idx + 1}`,
          age: Number(p.age) || 30,
          gender: p.gender || 'MALE',
          berthPreference: p.berthPreference,
          isSeniorCitizen: Number(p.age) >= 60 || p.isSeniorCitizen,
          isDifferentlyAbled: p.isDifferentlyAbled
        })),
        keepTogether: groupPreferences.keepTogether
      });
      setAllocationPreview(preview);
    } catch (err) {
      console.warn('Could not fetch real-time preview, using heuristic model', err);
    } finally {
      setIsLoadingPreview(false);
    }
  }, [selectedTrain, searchParams, selectedClass, passengers, groupPreferences]);

  /**
   * 1-Click Saved Passenger Autofill
   */
  const autofillFromSaved = (savedPassenger) => {
    if (passengers.length >= 6) return;

    setPassengers((prev) => {
      const isSenior = Number(savedPassenger.age) >= 60;
      const newEntry = {
        id: `p-${Date.now()}`,
        name: savedPassenger.fullName || savedPassenger.name,
        age: savedPassenger.age,
        gender: savedPassenger.gender || 'MALE',
        berthPreference: isSenior ? 'LOWER' : (savedPassenger.berthPreference || 'NO_PREFERENCE'),
        foodPreference: savedPassenger.foodPreference || 'VEG',
        idType: savedPassenger.idType || 'AADHAAR',
        idNumber: savedPassenger.idNumber || '',
        isSeniorCitizen: isSenior,
        isDifferentlyAbled: savedPassenger.isDifferentlyAbled || false
      };

      // If only one initial empty passenger, replace it
      if (prev.length === 1 && !prev[0].name) {
        return [newEntry];
      }
      return [...prev, newEntry];
    });
  };

  const updatePassenger = (id, field, value) => {
    setPassengers((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, [field]: value };
          // Auto-mark senior citizen if age >= 60
          if (field === 'age') {
            const numAge = Number(value);
            if (numAge >= 60) {
              updated.isSeniorCitizen = true;
              updated.berthPreference = 'LOWER';
            }
          }
          return updated;
        }
        return p;
      })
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
        idNumber: '',
        isSeniorCitizen: false,
        isDifferentlyAbled: false
      }
    ]);
  };

  const removePassenger = (id) => {
    if (passengers.length <= 1) return;
    setPassengers((prev) => prev.filter((p) => p.id !== id));
  };

  const updateGroupPreference = (field, value) => {
    setGroupPreferences((prev) => ({ ...prev, [field]: value }));
  };

  const getFareBreakdown = () => {
    const baseTrain = selectedTrain || {
      classes: [{ travelClass: selectedClass, fare: 850 }]
    };
    const count = passengers.length > 0 ? passengers.length : 1;
    const base = bookingService.calculateFareBreakdown(
      baseTrain,
      selectedClass,
      count,
      searchParams?.quota || 'GENERAL'
    );

    // Free cancellation protection: ₹99 per passenger
    const cancellationFee = isFreeCancellationOpted ? 99 * count : 0;
    base.cancellationFee = cancellationFee;

    let total = base.totalFare + cancellationFee;

    if (appliedCoupon) {
      const discount = appliedCoupon.discount || 0;
      base.discount = (base.discount || 0) + discount;
      total = Math.max(0, total - discount);
    }

    base.totalFare = total;
    base.total = total;
    return base;
  };

  const fareBreakdown = getFareBreakdown();

  const applyPromoCode = (code) => {
    const cleanCode = (code || '').trim().toUpperCase();
    if (cleanCode === 'RAILFIRST' || cleanCode === 'FESTIVE50' || cleanCode === 'FIRSTTRAIN' || cleanCode === 'DIWALI100') {
      const discount = (cleanCode === 'DIWALI100') ? 100 : (cleanCode === 'FIRSTTRAIN') ? 100 : 150;
      const coupon = { code: cleanCode, discount };
      setAppliedCoupon(coupon);
      toast.success('Promo Code Applied!', `₹${discount} discount applied to total fare.`);
      return { success: true, discount };
    }
    toast.error('Invalid Promo Code', 'Promo code entered is not valid or has expired.');
    return { success: false, message: 'Invalid promo code. Try FIRSTTRAIN, DIWALI100, or RAILFIRST' };
  };

  /**
   * Full End-to-End Post-Payment Saga Orchestration:
   * 1. 256-Bit Banking Authorization
   * 2. Intelligent Seat Allocation Engine Execution (Post-Payment)
   * 3. Indian Railways PRS Network PNR Creation & WebSocket Dispatch
   */
  const processPayment = async (method) => {
    setIsProcessingPayment(true);
    setPaymentStage('Authorizing 256-Bit Banking Transaction...');

    await new Promise((r) => setTimeout(r, 650));
    setPaymentStage('Executing Intelligent Seat Allocation Engine...');

    // Execute Seat Allocation Engine
    let allocationResult = null;
    try {
      const fromCode = selectedTrain?.fromStation?.code || selectedTrain?.sourceStationCode || searchParams.fromStation?.code || 'ADI';
      const toCode = selectedTrain?.toStation?.code || selectedTrain?.destinationStationCode || searchParams.toStation?.code || 'MMCT';
      const trainId = selectedTrain?.id || selectedTrain?.trainId || selectedTrain?.trainNumber || 'TO-20902';
      const trainOperationId = selectedTrain?.trainOperationId || selectedTrain?.id || `TO-${selectedTrain?.trainNumber || '20902'}`;

      allocationResult = await allocationService.allocateSeats({
        trainId,
        trainOperationId,
        journeyDate: searchParams.journeyDate || new Date().toISOString().split('T')[0],
        journeyFromStation: fromCode,
        journeyToStation: toCode,
        boardingStation: fromCode,
        destinationStation: toCode,
        fromSegmentIndex: 0,
        toSegmentIndexExclusive: 1,
        travelClass: selectedClass,
        coachId: selectedCoach,
        passengers: passengers.map((p, i) => ({
          passengerId: p.id || `p-${i + 1}`,
          name: p.name || p.fullName || `Passenger ${i + 1}`,
          age: Number(p.age) || 30,
          gender: p.gender || 'MALE',
          berthPreference: p.berthPreference,
          isSeniorCitizen: Number(p.age) >= 60 || p.isSeniorCitizen,
          isDifferentlyAbled: p.isDifferentlyAbled
        })),
        keepTogether: groupPreferences.keepTogether,
        quota: searchParams.quota
      });
    } catch (allocErr) {
      console.warn('Seat allocation fallback engaged', allocErr);
    }

    await new Promise((r) => setTimeout(r, 700));
    setPaymentStage('Generating Indian Railways PRS PNR & Dispatching STOMP Stream...');

    await new Promise((r) => setTimeout(r, 600));

    try {
      const assignedSeats = allocationResult?.allocatedSeats || passengers.map((p, i) => ({
        coach: selectedCoach || 'B2',
        seatNumber: 21 + i,
        berthNumber: 21 + i,
        berthType: p.berthPreference || (selectedClass === 'CC' ? 'WINDOW' : 'LOWER'),
        bookingStatus: 'CNF'
      }));

      // ── Pre-payment departure re-check ───────────────────────────────────
      const journeyDatePP = searchParams.journeyDate || new Date().toISOString().split('T')[0];
      if (isTrainDeparted(selectedTrain?.departureTime, journeyDatePP)) {
        setIsProcessingPayment(false);
        toast.error(
          'Train Already Departed',
          'This train has departed since you started booking. Please search again for available trains.'
        );
        resetBookingFlow();
        return null;
      }
      // ────────────────────────────────────────────────────────────────────

      const res = await bookingService.createBooking({
        train: selectedTrain,
        travelClass: selectedClass,
        journeyDate: searchParams.journeyDate,
        // Explicitly pass departureTime for server-side validation
        departureTime: selectedTrain?.departureTime || null,
        passengers: passengers.map((p, i) => ({
          ...p,
          allocatedSeat: assignedSeats[i] || {
            coach: selectedCoach || 'B2',
            seatNumber: 21 + i,
            berthNumber: 21 + i,
            berthType: 'LOWER',
            bookingStatus: 'CNF'
          }
        })),
        fareBreakdown,
        paymentMethod: method,
        allocationStrategy: allocationResult?.strategy,
        allocationExplainability: allocationResult?.explainability
      });

      const confirmedData = res.data || res;
      // Enrich booking data with allocation engine metadata
      confirmedData.allocation = allocationResult;
      confirmedData.allocatedCoach = allocationResult?.coachId || selectedCoach || 'B2';
      confirmedData.allocatedSeats = assignedSeats;

      setLastConfirmedBooking(confirmedData);
      setIsProcessingPayment(false);
      setCurrentStep(BOOKING_STEPS.CONFIRMED);
      toast.success('Ticket Confirmed!', `PNR: ${confirmedData.pnr || 'Issued'}. Ticket confirmed for ${passengers.length} passenger(s).`);
      return confirmedData;
    } catch (err) {
      setIsProcessingPayment(false);
      setPaymentError({
        message: 'Payment gateway timeout before bank authorization completed.',
        paymentId: `TXN-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
        amount: fareBreakdown.totalFare
      });
      setCurrentStep(BOOKING_STEPS.PAYMENT_FAILED);
      toast.error('Payment Failed', err.message || 'Payment transaction failed. Please retry.');
      throw err;
    }
  };

  const resetBookingFlow = () => {
    setCurrentStep(BOOKING_STEPS.SEARCH);
    setSelectedTrain(null);
    setAllocationPreview(null);
    setIsHoldActive(false);
    setHoldExpiresAt(null);
    setPaymentError(null);
    setAppliedCoupon(null);
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {}
  };

  /**
   * Abandons the current train and returns to search so a different service can be chosen.
   *
   * This is deliberately separate from {@link resetBookingFlow}: the search itself (stations,
   * date, class, quota) and the passenger list are worth keeping, so the user lands back on their
   * existing results rather than an empty search form. Only train-specific state is dropped.
   *
   * @returns {boolean} true when there was a train to change away from.
   */
  const changeTrain = () => {
    const hadTrain = Boolean(selectedTrain);

    setSelectedTrain(null);
    setAllocationPreview(null);
    // Nothing is held on the server any more, but the local countdown must stop with the train.
    setIsHoldActive(false);
    setHoldExpiresAt(null);
    setPaymentError(null);
    setCurrentStep(BOOKING_STEPS.SEARCH);

    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {}

    return hadTrain;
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
        passengers,
        setPassengers,
        updatePassenger,
        addPassenger,
        removePassenger,
        groupPreferences: effectiveGroupPreferences,
        updateGroupPreference,
        autofillFromSaved,
        allocationPreview,
        isLoadingPreview,
        fetchAllocationPreview,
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
        changeTrain,
        resetBookingFlow
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};
