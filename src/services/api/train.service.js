/**
 * 3. Train Catalog, Stations & Inventory Service (/api/v1/*)
 * Pure dynamic live backend service — No hardcoded or dummy train records.
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';

export const trainService = {
  /**
   * 3.1 Search Trains
   * @param {{ origin: string, destination: string, travelDate: string }} params
   */
  async searchTrains(params = {}) {
    const today = new Date().toISOString().split('T')[0];
    const originRaw = params.origin || params.fromCode || params.fromStation?.code || params.fromStation?.city || 'ADI';
    const destRaw = params.destination || params.toCode || params.toStation?.code || params.toStation?.city || 'MMCT';
    const queryParams = {
      origin: String(originRaw).trim(),
      destination: String(destRaw).trim(),
      travelDate: params.travelDate || params.journeyDate || today
    };

    const res = await executeRequest(() => apiClient.get(API_ENDPOINTS.TRAINS.SEARCH, { params: queryParams }));
    if (Array.isArray(res)) return res;
    if (res?.data && Array.isArray(res.data)) return res.data;
    return [];
  },

  /**
   * 3.2 Get Train Details by Number
   * @param {string} trainNumber
   */
  async getTrainByNumber(trainNumber) {
    const res = await executeRequest(() => apiClient.get(API_ENDPOINTS.TRAINS.BY_NUMBER(trainNumber)));
    return res?.data || res || null;
  },

  /**
   * 3.3 Get Train Full Schedule / Route Stops
   * @param {string} trainId
   */
  async getTrainSchedule(trainId) {
    const res = await executeRequest(() => apiClient.get(API_ENDPOINTS.TRAINS.SCHEDULE(trainId)));
    return res?.data || res || [];
  },

  /**
   * 3.4 Stations Autocomplete / Lookup
   * @param {string} [city]
   */
  async getStations(city = '') {
    return executeRequest(() => apiClient.get(API_ENDPOINTS.TRAINS.STATIONS, { params: { city } }));
  },

  /**
   * 3.5 Real-time Seat Availability Check
   * @param {{ trainId: string, travelDate: string, travelClass: string }} params
   */
  async getSeatAvailability(params) {
    return executeRequest(() => apiClient.get(API_ENDPOINTS.TRAINS.AVAILABILITY, { params }));
  },

  /**
   * 3.6 Hold Seats (Temporary 10-Minute Reservation During Checkout)
   * @param {{ trainId: string, travelDate: string, travelClass: string, seatCount: number, quota?: string }} payload
   */
  async holdSeats(payload) {
    return executeRequest(() => apiClient.post(API_ENDPOINTS.TRAINS.HOLD_SEATS, payload));
  },

  /**
   * 3.7 Release Seat Hold
   * @param {string} holdReference
   */
  async releaseSeatHold(holdReference) {
    return executeRequest(() => apiClient.delete(API_ENDPOINTS.TRAINS.RELEASE_SEAT_HOLD(holdReference)));
  },

  /**
   * 3.8 Live PNR Waitlist / RAC Position Inquiry
   * @param {string} pnr
   */
  async getWaitlistStatus(pnr) {
    return executeRequest(() => apiClient.get(API_ENDPOINTS.TRAINS.WAITLIST(pnr)));
  },

  /**
   * 3.9 Live Coach Seat Layout from Backend Allocation Engine
   * @param {string} trainId
   * @param {string} coachId
   * @param {string} [travelClass]
   */
  async getCoachSeats(trainId, coachId = 'B3') {
    try {
      const res = await executeRequest(() =>
        apiClient.get(API_ENDPOINTS.ALLOCATIONS.COACH_LAYOUT(trainId, coachId))
      );
      if (Array.isArray(res)) return res;
      if (Array.isArray(res?.seats)) return res.seats;
      if (Array.isArray(res?.data)) return res.data;
    } catch (err) {
      console.warn('Could not fetch coach layout from backend:', err);
    }
    return [];
  }
};

export default trainService;
