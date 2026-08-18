import { INITIAL_BOOKINGS } from '../../data/mockData.js';
import { simulateApiCall, ApiError } from '../http/apiClient.js';

let activeBookings = [...INITIAL_BOOKINGS];

export const bookingService = {
  async getMyTrips() {
    return simulateApiCall([...activeBookings], 150);
  },

  async getBookingByPnr(pnr) {
    const cleanPnr = (pnr || '').replace(/[\s-]/g, '');
    const found = activeBookings.find((b) => b.pnr.replace(/[\s-]/g, '') === cleanPnr);
    if (!found) {
      if (cleanPnr.length >= 6) {
        const dummy = {
          ...INITIAL_BOOKINGS[0],
          id: `BK-${Date.now()}`,
          pnr: cleanPnr,
          currentStatusNote: 'Status: Confirmed (Coach B2, Berth 21)',
          bookingTimestamp: new Date(Date.now() - 86400000 * 2).toISOString()
        };
        return simulateApiCall(dummy, 200);
      }
      throw new ApiError('No booking found for this PNR. Please verify the 10-digit number.', 'PNR_NOT_FOUND', 404);
    }
    return simulateApiCall(found, 200);
  },

  calculateFareBreakdown(train, travelClass = '3A', passengersCount = 1, quota = 'GN') {
    const classInfo = (train && train.classes && train.classes.find((c) => c.travelClass === travelClass)) || (train && train.classes && train.classes[0]) || { fare: 850 };
    const unitFare = classInfo.fare || 850;
    const baseFare = unitFare * passengersCount;
    const reservationFee = travelClass === '1A' || travelClass === 'EC' ? 60 * passengersCount : 40 * passengersCount;
    const superfastCharge = 45 * passengersCount;
    const tatkalCharge = quota === 'TQ' || quota === 'PT' ? Math.round(baseFare * 0.3) : 0;
    const dynamicPricing = quota === 'PT' ? Math.round(baseFare * 0.2) : 0;
    const taxableAmount = baseFare + reservationFee + superfastCharge + tatkalCharge + dynamicPricing;
    const gst = Math.round(taxableAmount * 0.05);
    const travelInsurance = 1 * passengersCount;
    const discount = baseFare > 2000 ? 100 : 0;
    const totalFare = taxableAmount + gst + travelInsurance - discount;
    const refundableEstimate = Math.max(0, totalFare - 180 * passengersCount);

    return {
      baseFare,
      reservationFee,
      superfastCharge,
      dynamicPricing,
      gst,
      tatkalCharge,
      travelInsurance,
      discount,
      totalFare,
      refundableEstimate
    };
  },

  async createBooking(payload) {
    const fareBreakdown = this.calculateFareBreakdown(payload.train, payload.travelClass, payload.passengers.length, payload.quota);
    const pnr = `84${Math.floor(10000000 + Math.random() * 90000000)}`;

    const newBooking = {
      id: `BK-${Date.now().toString().slice(-6)}`,
      pnr,
      train: payload.train,
      journeyDate: payload.journeyDate,
      travelClass: payload.travelClass,
      quota: payload.quota,
      passengers: payload.passengers,
      fareBreakdown,
      status: 'CONFIRMED',
      bookingTimestamp: new Date().toISOString(),
      paymentId: payload.paymentId,
      paymentMethod: payload.paymentMethod,
      currentStatusNote: `Confirmed in Coach ${payload.travelClass === 'CC' || payload.travelClass === 'EC' ? 'C1' : 'B2'}`
    };

    activeBookings = [newBooking, ...activeBookings];
    return simulateApiCall(newBooking, 300);
  },

  async cancelBooking(bookingId, passengerIds = [], refundDestination = 'ORIGINAL_SOURCE') {
    const bookingIndex = activeBookings.findIndex((b) => b.id === bookingId);
    if (bookingIndex === -1) {
      throw new ApiError('Booking not found', 'BOOKING_NOT_FOUND', 404);
    }

    const booking = activeBookings[bookingIndex];
    const isFullCancellation = passengerIds.length === 0 || passengerIds.length >= booking.passengers.length;
    const cancelledCount = passengerIds.length > 0 ? passengerIds.length : booking.passengers.length;
    const cancellationFee = 180 * cancelledCount;
    const refundAmount = Math.max(0, booking.fareBreakdown.totalFare - cancellationFee);

    const updatedBooking = {
      ...booking,
      status: isFullCancellation ? 'CANCELLED' : 'PARTIALLY_CANCELLED',
      cancellationDetails: {
        cancelledAt: new Date().toISOString(),
        refundAmount,
        cancellationFee,
        refundStatus: 'INITIATED',
        refundId: `REF-${Date.now().toString().slice(-6)}`,
        refundDestination: refundDestination === 'RAIL_WALLET' ? 'RailConnect Credits (+5% Bonus)' : 'Original Bank / UPI Account'
      }
    };

    activeBookings[bookingIndex] = updatedBooking;
    return simulateApiCall(updatedBooking, 300);
  }
};
