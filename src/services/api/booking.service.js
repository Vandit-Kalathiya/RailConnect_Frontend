/**
 * 4. Booking & PNR Reservation Service (/api/v1/bookings)
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';

export const bookingService = {
  /**
   * 4.1 Initiate / Create Ticket Booking
   * @param {{
   *   trainId: string,
   *   trainNumber: string,
   *   trainName: string,
   *   originStationCode: string,
   *   destinationStationCode: string,
   *   travelDate: string,
   *   travelClass: string,
   *   quota: string,
   *   totalFare: number,
   *   holdReference?: string,
   *   status?: string,
   *   passengers: Array<{ fullName: string, age: number, gender: string, berthPreference?: string, allocatedSeat?: string }>
   * }} payload
   */
  async createBooking(payload) {
    const formattedPayload = {
      trainId: payload.trainId || payload.train?.id || 'trn_12952',
      trainNumber: payload.trainNumber || payload.train?.number || payload.train?.trainNumber || '12952',
      trainName: payload.trainName || payload.train?.name || payload.train?.trainName || 'Mumbai Rajdhani Express',
      originStationCode: payload.originStationCode || payload.train?.fromStation?.code || 'NDLS',
      destinationStationCode: payload.destinationStationCode || payload.train?.toStation?.code || 'MMCT',
      travelDate: payload.travelDate || payload.journeyDate || new Date().toISOString().split('T')[0],
      departureTime: payload.departureTime || payload.train?.departureTime || null,
      travelClass: payload.travelClass || '3A',
      quota: payload.quota || 'GENERAL',
      totalFare: payload.totalFare || payload.fareBreakdown?.totalFare || 2450.0,
      holdReference: payload.holdReference || null,
      status: payload.status || 'INITIATED',
      passengers: (payload.passengers || []).map((p) => {
        let seatStr = null;
        if (typeof p.allocatedSeat === 'string') {
          seatStr = p.allocatedSeat;
        } else if (p.allocatedSeat && typeof p.allocatedSeat === 'object') {
          const seatNum = p.allocatedSeat.seatNumber ?? p.allocatedSeat.berthNumber;
          seatStr = `${p.allocatedSeat.coach || 'B2'}-${seatNum}${p.allocatedSeat.berthType ? ` (${p.allocatedSeat.berthType})` : ''}`;
        }
        return {
          fullName: p.fullName || p.name,
          age: Number(p.age),
          gender: p.gender,
          berthPreference: p.berthPreference || 'LOWER',
          allocatedSeat: seatStr
        };
      })
    };

    return executeRequest(() => apiClient.post(API_ENDPOINTS.BOOKINGS.CREATE, formattedPayload));
  },

  /**
   * 4.2 Query PNR Status
   * @param {string} pnr - 10-digit PNR
   */
  async getBookingByPnr(pnr) {
    const cleanPnr = (pnr || '').replace(/[\s-]/g, '');
    return executeRequest(() => apiClient.get(API_ENDPOINTS.BOOKINGS.PNR_STATUS(cleanPnr)));
  },

  /**
   * 4.3 Get User Bookings List (Paginated)
   * @param {number} [page=0]
   * @param {number} [size=10]
   */
  async getUserBookings(page = 0, size = 10) {
    try {
      const res = await executeRequest(() => apiClient.get(API_ENDPOINTS.BOOKINGS.USER_BOOKINGS, { params: { page, size } }));
      return res?.data || res;
    } catch {
      return { content: [], totalElements: 0, totalPages: 0, page, size };
    }
  },

  /**
   * 4.4 Confirm Booking Post-Payment
   * @param {string} pnr
   * @param {{ holdReference?: string, allocatedSeats?: string[], status?: string }} [payload]
   */
  async confirmBooking(pnr, payload = {}) {
    const cleanPnr = (pnr || '').replace(/[\s-]/g, '');
    return executeRequest(() => apiClient.post(`/api/v1/bookings/${cleanPnr}/confirm`, payload));
  },

  /**
   * Alias for backward compatibility
   */
  async getMyTrips() {
    const res = await this.getUserBookings(0, 50);
    return res?.content || res || [];
  },

  /**
   * 4.5 Cancel Booking (Full or Partial)
   * @param {string} pnr
   * @param {{ reason?: string, passengerIds?: string[] }} [options]
   */
  async cancelBooking(pnr, options = {}) {
    const cleanPnr = (pnr || '').replace(/[\s-]/g, '');
    return executeRequest(() => apiClient.post(API_ENDPOINTS.BOOKINGS.CANCEL(cleanPnr), options));
  },

  /**
   * Detailed Fare Calculation Engine
   */
  calculateFareBreakdown(train, travelClass = '3A', passengersCount = 1, quota = 'GENERAL') {
    const classInfo =
      (train && train.classes && train.classes.find((c) => c.travelClass === travelClass)) ||
      (train && train.classAvailabilities && train.classAvailabilities.find((c) => c.travelClass === travelClass)) ||
      { fare: 850 };

    const unitFare = classInfo.fare || 850;
    const baseFare = unitFare * passengersCount;
    const reservationFee = travelClass === '1A' || travelClass === 'EC' ? 60 * passengersCount : 40 * passengersCount;
    const superfastCharge = 45 * passengersCount;
    const irctcConvenienceFee = 20;
    const tatkalCharge = quota === 'TATKAL' || quota === 'PREMIUM_TATKAL' || quota === 'TQ' || quota === 'PT' ? Math.round(baseFare * 0.3) : 0;
    const dynamicPricing = quota === 'PREMIUM_TATKAL' || quota === 'PT' ? Math.round(baseFare * 0.2) : 0;
    const taxableAmount = baseFare + reservationFee + superfastCharge + tatkalCharge + dynamicPricing;
    const gst = Math.round(taxableAmount * 0.05);
    const travelInsurance = 0; // Complimentary free insurance
    const discount = baseFare > 2000 ? 100 : 0;
    const totalFare = taxableAmount + gst + irctcConvenienceFee + travelInsurance - discount;
    const refundableEstimate = Math.max(0, totalFare - 180 * passengersCount);

    return {
      baseFare,
      reservationFee,
      superfastCharge,
      irctcConvenienceFee,
      dynamicPricing,
      gst,
      tatkalCharge,
      travelInsurance,
      discount,
      totalFare,
      total: totalFare,
      refundableEstimate
    };
  }
};

export default bookingService;