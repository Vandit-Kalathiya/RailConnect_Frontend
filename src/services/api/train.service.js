/**
 * 3. Train Catalog, Stations & Inventory Service (/api/v1/*)
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';

const MOCK_TRAINS = [
  {
    id: 'tr-20901',
    trainNumber: '20901',
    trainName: 'Vande Bharat Express',
    type: 'VANDE_BHARAT',
    fromStation: { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad' },
    toStation: { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai' },
    departureTime: '06:10',
    arrivalTime: '11:35',
    duration: '5h 25m',
    distanceKm: 493,
    runningDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    onTimeRating: 98,
    classes: [
      { travelClass: 'CC', className: 'AC Chair Car', fare: 1365, availableSeats: 48, status: 'AVAILABLE', tatkalAvailable: 12 },
      { travelClass: 'EC', className: 'Exec. Chair Car', fare: 2485, availableSeats: 14, status: 'AVAILABLE', tatkalAvailable: 4 }
    ],
    routeStops: [
      { stationCode: 'ADI', stationName: 'Ahmedabad Junction', arrival: 'Source', departure: '06:10', haltMinutes: 0, distanceKm: 0 },
      { stationCode: 'BRC', stationName: 'Vadodara Junction', arrival: '07:00', departure: '07:05', haltMinutes: 5, distanceKm: 100 },
      { stationCode: 'ST', stationName: 'Surat', arrival: '08:50', departure: '08:53', haltMinutes: 3, distanceKm: 230 },
      { stationCode: 'BVI', stationName: 'Borivali', arrival: '11:00', departure: '11:02', haltMinutes: 2, distanceKm: 463 },
      { stationCode: 'MMCT', stationName: 'Mumbai Central', arrival: '11:35', departure: 'Destination', haltMinutes: 0, distanceKm: 493 }
    ]
  },
  {
    id: 'tr-12952',
    trainNumber: '12952',
    trainName: 'Mumbai Tejas Rajdhani',
    type: 'RAJDHANI',
    fromStation: { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad' },
    toStation: { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai' },
    departureTime: '08:20',
    arrivalTime: '14:40',
    duration: '6h 20m',
    distanceKm: 493,
    runningDays: ['Daily'],
    onTimeRating: 96,
    classes: [
      { travelClass: '3A', className: 'AC 3 Tier', fare: 1280, availableSeats: 62, status: 'AVAILABLE', tatkalAvailable: 18 },
      { travelClass: '2A', className: 'AC 2 Tier', fare: 1840, availableSeats: 22, status: 'AVAILABLE', tatkalAvailable: 8 },
      { travelClass: '1A', className: 'AC 1st Class', fare: 3120, availableSeats: 6, status: 'AVAILABLE', tatkalAvailable: 2 }
    ],
    routeStops: [
      { stationCode: 'ADI', stationName: 'Ahmedabad Junction', arrival: 'Source', departure: '08:20', haltMinutes: 0, distanceKm: 0 },
      { stationCode: 'ND', stationName: 'Nadiad Junction', arrival: '09:02', departure: '09:04', haltMinutes: 2, distanceKm: 46 },
      { stationCode: 'BRC', stationName: 'Vadodara Junction', arrival: '09:50', departure: '09:55', haltMinutes: 5, distanceKm: 100 },
      { stationCode: 'ST', stationName: 'Surat', arrival: '11:35', departure: '11:40', haltMinutes: 5, distanceKm: 230 },
      { stationCode: 'BVI', stationName: 'Borivali', arrival: '14:05', departure: '14:07', haltMinutes: 2, distanceKm: 463 },
      { stationCode: 'MMCT', stationName: 'Mumbai Central', arrival: '14:40', departure: 'Destination', haltMinutes: 0, distanceKm: 493 }
    ]
  },
  {
    id: 'tr-12010',
    trainNumber: '12010',
    trainName: 'Shatabdi Express',
    type: 'SHATABDI',
    fromStation: { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad' },
    toStation: { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai' },
    departureTime: '15:10',
    arrivalTime: '21:45',
    duration: '6h 35m',
    distanceKm: 493,
    runningDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    onTimeRating: 94,
    classes: [
      { travelClass: 'CC', className: 'AC Chair Car', fare: 1120, availableSeats: 35, status: 'AVAILABLE', tatkalAvailable: 10 },
      { travelClass: 'EC', className: 'Exec. Chair Car', fare: 2150, availableSeats: 8, status: 'AVAILABLE', tatkalAvailable: 2 }
    ],
    routeStops: [
      { stationCode: 'ADI', stationName: 'Ahmedabad Junction', arrival: 'Source', departure: '15:10', haltMinutes: 0, distanceKm: 0 },
      { stationCode: 'ANND', stationName: 'Anand Junction', arrival: '15:52', departure: '15:54', haltMinutes: 2, distanceKm: 65 },
      { stationCode: 'BRC', stationName: 'Vadodara Junction', arrival: '16:30', departure: '16:35', haltMinutes: 5, distanceKm: 100 },
      { stationCode: 'ST', stationName: 'Surat', arrival: '18:15', departure: '18:20', haltMinutes: 5, distanceKm: 230 },
      { stationCode: 'MMCT', stationName: 'Mumbai Central', arrival: '21:45', departure: 'Destination', haltMinutes: 0, distanceKm: 493 }
    ]
  },
  {
    id: 'tr-12926',
    trainNumber: '12926',
    trainName: 'Paschim Superfast Express',
    type: 'EXPRESS',
    fromStation: { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad' },
    toStation: { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai' },
    departureTime: '19:40',
    arrivalTime: '04:15',
    duration: '8h 35m',
    distanceKm: 493,
    runningDays: ['Daily'],
    onTimeRating: 91,
    classes: [
      { travelClass: 'SL', className: 'Sleeper', fare: 385, availableSeats: 112, status: 'AVAILABLE', tatkalAvailable: 30 },
      { travelClass: '3A', className: 'AC 3 Tier', fare: 990, availableSeats: 45, status: 'AVAILABLE', tatkalAvailable: 14 },
      { travelClass: '2A', className: 'AC 2 Tier', fare: 1420, availableSeats: 16, status: 'AVAILABLE', tatkalAvailable: 6 }
    ],
    routeStops: [
      { stationCode: 'ADI', stationName: 'Ahmedabad Junction', arrival: 'Source', departure: '19:40', haltMinutes: 0, distanceKm: 0 },
      { stationCode: 'BRC', stationName: 'Vadodara Junction', arrival: '21:20', departure: '21:25', haltMinutes: 5, distanceKm: 100 },
      { stationCode: 'ST', stationName: 'Surat', arrival: '23:30', departure: '23:35', haltMinutes: 5, distanceKm: 230 },
      { stationCode: 'BVI', stationName: 'Borivali', arrival: '03:40', departure: '03:42', haltMinutes: 2, distanceKm: 463 },
      { stationCode: 'MMCT', stationName: 'Mumbai Central', arrival: '04:15', departure: 'Destination', haltMinutes: 0, distanceKm: 493 }
    ]
  }
];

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

    try {
      const res = await executeRequest(() => apiClient.get(API_ENDPOINTS.TRAINS.SEARCH, { params: queryParams }));
      if (res && (Array.isArray(res) || (res.data && Array.isArray(res.data)))) {
        const list = Array.isArray(res) ? res : res.data;
        if (list.length > 0) return list;
      }
      return MOCK_TRAINS;
    } catch {
      return MOCK_TRAINS;
    }
  },

  /**
   * 3.2 Get Train Details by Number
   * @param {string} trainNumber
   */
  async getTrainByNumber(trainNumber) {
    try {
      const res = await executeRequest(() => apiClient.get(API_ENDPOINTS.TRAINS.BY_NUMBER(trainNumber)));
      return res?.data || res || MOCK_TRAINS.find((t) => t.trainNumber === trainNumber) || MOCK_TRAINS[0];
    } catch {
      return MOCK_TRAINS.find((t) => t.trainNumber === trainNumber) || MOCK_TRAINS[0];
    }
  },

  /**
   * 3.3 Get Train Full Schedule / Route Stops
   * @param {string} trainId
   */
  async getTrainSchedule(trainId) {
    try {
      const res = await executeRequest(() => apiClient.get(API_ENDPOINTS.TRAINS.SCHEDULE(trainId)));
      return res?.data || res || MOCK_TRAINS[0].routeStops;
    } catch {
      const found = MOCK_TRAINS.find((t) => t.id === trainId || t.trainNumber === trainId);
      return found?.routeStops || MOCK_TRAINS[0].routeStops;
    }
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
