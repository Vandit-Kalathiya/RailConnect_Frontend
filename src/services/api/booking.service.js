/**
 * 4. Booking & PNR Reservation Service (/api/v1/bookings)
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';
import { mockFallback } from '../http/mockFallback.js';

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
   *   passengers: Array<{ fullName: string, age: number, gender: string, berthPreference?: string }>
   * }} payload
   */
  async createBooking(payload) {
    const formattedPayload = {
      trainId: payload.trainId || payload.train?.id || 'trn_12952',
      trainNumber: payload.trainNumber || payload.train?.number || '12952',
      trainName: payload.trainName || payload.train?.name || 'Mumbai Rajdhani Express',
      originStationCode: payload.originStationCode || payload.train?.fromStation?.code || 'NDLS',
      destinationStationCode: payload.destinationStationCode || payload.train?.toStation?.code || 'MMCT',
      travelDate: payload.travelDate || payload.journeyDate || '2026-09-01',
      travelClass: payload.travelClass || '3A',
      quota: payload.quota || 'GENERAL',
      totalFare: payload.totalFare || payload.fareBreakdown?.totalFare || 2450.0,
      passengers: (payload.passengers || []).map((p) => ({
        fullName: p.fullName || p.name,
        age: Number(p.age),
        gender: p.gender,
        berthPreference: p.berthPreference || 'LOWER'
      }))
    };

    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.BOOKINGS.CREATE, formattedPayload),
      () => mockFallback.createBooking(formattedPayload)
    );
  },

  /**
   * 4.2 Query PNR Status
   * @param {string} pnr - 10-digit PNR
   */
  async getBookingByPnr(pnr) {
    const cleanPnr = (pnr || '').replace(/[\s-]/g, '');
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.BOOKINGS.PNR_STATUS(cleanPnr)),
      () => mockFallback.getBookingByPnr(cleanPnr)
    );
  },

  /**
   * 4.3 Get User Bookings List (Paginated)
   * @param {number} [page=0]
   * @param {number} [size=10]
   */
  async getUserBookings(page = 0, size = 10) {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.BOOKINGS.USER_BOOKINGS, { params: { page, size } }),
      () => mockFallback.getUserBookings(page, size)
    );
  },

  /**
   * Alias for backward compatibility
   */
  async getMyTrips() {
    const res = await this.getUserBookings(0, 50);
    return res.content || res;
  },

  /**
   * 4.4 Cancel Booking (Full or Partial)
   * @param {string} pnr
   * @param {{ reason?: string, passengerIds?: string[] }} [options]
   */
  async cancelBooking(pnr, options = {}) {
    const cleanPnr = (pnr || '').replace(/[\s-]/g, '');
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.BOOKINGS.CANCEL(cleanPnr), options),
      () => mockFallback.cancelBooking(cleanPnr, options.reason)
    );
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
    const tatkalCharge = quota === 'TATKAL' || quota === 'PREMIUM_TATKAL' || quota === 'TQ' || quota === 'PT' ? Math.round(baseFare * 0.3) : 0;
    const dynamicPricing = quota === 'PREMIUM_TATKAL' || quota === 'PT' ? Math.round(baseFare * 0.2) : 0;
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
  }
};

export default bookingService;
