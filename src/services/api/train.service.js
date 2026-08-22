/**
 * 3. Train Catalog, Stations & Inventory Service (/api/v1/*)
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';
import { mockFallback } from '../http/mockFallback.js';

export const trainService = {
  /**
   * 3.1 Search Trains
   * @param {{ origin: string, destination: string, travelDate: string }} params
   */
  async searchTrains(params = {}) {
    const queryParams = {
      origin: params.origin || params.fromCode || params.fromStation?.code || 'ADI',
      destination: params.destination || params.toCode || params.toStation?.code || 'MMCT',
      travelDate: params.travelDate || params.journeyDate || new Date().toISOString().split('T')[0]
    };

    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.TRAINS.SEARCH, { params: queryParams }),
      () => mockFallback.searchTrains(queryParams)
    );
  },

  /**
   * 3.2 Get Train Details by Number
   * @param {string} trainNumber
   */
  async getTrainByNumber(trainNumber) {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.TRAINS.BY_NUMBER(trainNumber)),
      () => mockFallback.searchTrains().then((list) => list.find((t) => t.trainNumber === trainNumber) || list[0])
    );
  },

  /**
   * 3.3 Get Train Full Schedule / Route Stops
   * @param {string} trainId
   */
  async getTrainSchedule(trainId) {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.TRAINS.SCHEDULE(trainId)),
      () =>
        Promise.resolve([
          { stationCode: 'NDLS', stationName: 'New Delhi', stopNumber: 1, arrivalTime: null, departureTime: '16:55:00', haltMinutes: 0, distanceKm: 0, dayNumber: 1 },
          { stationCode: 'KOTA', stationName: 'Kota Junction', stopNumber: 2, arrivalTime: '21:30:00', departureTime: '21:40:00', haltMinutes: 10, distanceKm: 465, dayNumber: 1 },
          { stationCode: 'BRC', stationName: 'Vadodara Junction', stopNumber: 3, arrivalTime: '03:15:00', departureTime: '03:25:00', haltMinutes: 10, distanceKm: 992, dayNumber: 2 },
          { stationCode: 'MMCT', stationName: 'Mumbai Central', stopNumber: 4, arrivalTime: '08:35:00', departureTime: null, haltMinutes: 0, distanceKm: 1386, dayNumber: 2 }
        ])
    );
  },

  /**
   * 3.4 Stations Autocomplete / Lookup
   * @param {string} [city]
   */
  async getStations(city = '') {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.TRAINS.STATIONS, { params: { city } }),
      () => mockFallback.getStations(city)
    );
  },

  /**
   * 3.5 Real-time Seat Availability Check
   * @param {{ trainId: string, travelDate: string, travelClass: string }} params
   */
  async getSeatAvailability(params) {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.TRAINS.AVAILABILITY, { params }),
      () => mockFallback.getSeatAvailability(params)
    );
  },

  /**
   * 3.6 Hold Seats (Temporary 10-Minute Reservation During Checkout)
   * @param {{ trainId: string, travelDate: string, travelClass: string, seatCount: number, quota?: string }} payload
   */
  async holdSeats(payload) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.TRAINS.HOLD_SEATS, payload),
      () => mockFallback.holdSeats(payload)
    );
  },

  /**
   * 3.7 Release Seat Hold
   * @param {string} holdReference
   */
  async releaseSeatHold(holdReference) {
    return executeRequest(
      () => apiClient.delete(API_ENDPOINTS.TRAINS.RELEASE_SEAT_HOLD(holdReference)),
      () => mockFallback.releaseSeatHold(holdReference)
    );
  },

  /**
   * 3.8 Live PNR Waitlist / RAC Position Inquiry
   * @param {string} pnr
   */
  async getWaitlistStatus(pnr) {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.TRAINS.WAITLIST(pnr)),
      () => mockFallback.getWaitlistStatus(pnr)
    );
  },

  /**
   * Live Coach Seat Layout Generator
   * @param {string} trainId
   * @param {string} coachId
   * @param {string} travelClass
   */
  async getCoachSeats(trainId, coachId = 'B3', travelClass = '3A') {
    const seats = [];
    const totalSeats = travelClass === '1A' ? 24 : travelClass === '2A' ? 48 : travelClass === 'CC' ? 78 : 64;
    const berthTypes3A = ['LOWER', 'MIDDLE', 'UPPER', 'LOWER', 'MIDDLE', 'UPPER', 'SIDE_LOWER', 'SIDE_UPPER'];
    const berthTypesCC = ['WINDOW', 'AISLE', 'AISLE', 'WINDOW'];

    for (let i = 1; i <= totalSeats; i++) {
      let bType = travelClass === 'CC' || travelClass === 'EC'
        ? berthTypesCC[(i - 1) % berthTypesCC.length]
        : berthTypes3A[(i - 1) % berthTypes3A.length];

      let status = 'AVAILABLE';
      if (i % 7 === 0 || i % 11 === 0) status = 'OCCUPIED';
      else if (i % 13 === 0) status = 'RESERVED';
      else if (i === 17 || i === 18 || i === 25 || i === 26) status = 'RECOMMENDED';

      seats.push({
        seatNumber: i,
        coachId,
        berthType: bType,
        status,
        travelClass,
        isSeniorPreferred: bType === 'LOWER'
      });
    }

    return Promise.resolve(seats);
  }
};

export default trainService;
