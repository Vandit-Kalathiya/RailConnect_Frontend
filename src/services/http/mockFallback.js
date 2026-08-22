/**
 * Resilient Development & Offline Mock Fallback Provider
 * Simulates backend responses when the API gateway (:4000) is unreachable or mock mode is active.
 */

import {
  MOCK_TRAINS,
  STATIONS,
  INITIAL_BOOKINGS,
  CURRENT_USER,
  INITIAL_NOTIFICATIONS as INITIAL_NOTIFS
} from '../../data/mockData.js';

// In-memory persistent mock state
let mockBookings = [...INITIAL_BOOKINGS];
let mockUser = {
  ...CURRENT_USER,
  id: 'usr_99f2e32a',
  roles: ['ROLE_USER', 'ROLE_ADMIN'],
  status: 'ACTIVE',
  emailVerified: true,
  phoneVerified: true,
  mfaEnabled: false
};
let mockPassengers = [...(CURRENT_USER.savedPassengers || [])];
let mockAddresses = [
  {
    id: 'addr_1',
    addressType: 'HOME',
    line1: '452 Metro Boulevard, Suite 10',
    line2: 'Near Central Park',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400001',
    country: 'India',
    isDefault: true
  }
];
let mockContacts = [
  {
    id: 'cnt_1',
    name: 'Robert Morgan',
    relationship: 'FATHER',
    phoneNumber: '+919876543210',
    email: 'robert.morgan@example.com'
  }
];
let mockPreferences = {
  preferredClass: '3A',
  preferredBerth: 'LOWER',
  preferredMeal: 'VEG',
  emailNotifications: true,
  smsNotifications: true,
  whatsappNotifications: true,
  promotionalNotifications: false
};
let mockNotifications = [...INITIAL_NOTIFS];
let mockHeldSeats = new Map();

export const mockFallback = {
  // Auth Handlers
  async login(payload) {
    return {
      accessToken: `mock_jwt_access_${Date.now()}`,
      refreshToken: `mock_jwt_refresh_${Date.now()}`,
      tokenType: 'Bearer',
      expiresIn: 900000,
      mfaRequired: false,
      mfaToken: null,
      user: {
        id: mockUser.id,
        email: payload.email || mockUser.email,
        fullName: mockUser.name || 'Alex Morgan',
        roles: mockUser.roles,
        mfaEnabled: mockUser.mfaEnabled
      }
    };
  },

  async register(payload) {
    return {
      id: `usr_${Math.random().toString(36).substring(2, 9)}`,
      email: payload.email,
      fullName: payload.fullName,
      phoneNumber: payload.phoneNumber || '+919876543210',
      roles: ['ROLE_USER'],
      status: 'ACTIVE',
      emailVerified: false,
      mfaEnabled: false,
      createdAt: new Date().toISOString()
    };
  },

  async refresh() {
    return {
      accessToken: `mock_jwt_refreshed_${Date.now()}`,
      refreshToken: `mock_jwt_refresh_rot_${Date.now()}`,
      tokenType: 'Bearer',
      expiresIn: 900000,
      mfaRequired: false,
      user: {
        id: mockUser.id,
        email: mockUser.email,
        fullName: mockUser.name,
        roles: mockUser.roles
      }
    };
  },

  async getProfile() {
    return { ...mockUser };
  },

  async updateProfile(updates) {
    mockUser = { ...mockUser, ...updates };
    return { ...mockUser };
  },

  // Passengers
  async getPassengers() {
    return [...mockPassengers];
  },

  async addPassenger(passenger) {
    const newPassenger = {
      ...passenger,
      id: `pas_${Date.now().toString().slice(-4)}`
    };
    mockPassengers = [...mockPassengers, newPassenger];
    return newPassenger;
  },

  async deletePassenger(passengerId) {
    mockPassengers = mockPassengers.filter((p) => p.id !== passengerId);
    return null;
  },

  // Addresses
  async getAddresses() {
    return [...mockAddresses];
  },

  async addAddress(address) {
    const newAddr = { ...address, id: `addr_${Date.now().toString().slice(-4)}` };
    mockAddresses = [...mockAddresses, newAddr];
    return newAddr;
  },

  async deleteAddress(addressId) {
    mockAddresses = mockAddresses.filter((a) => a.id !== addressId);
    return null;
  },

  // Emergency Contacts
  async getEmergencyContacts() {
    return [...mockContacts];
  },

  async addEmergencyContact(contact) {
    const newContact = { ...contact, id: `cnt_${Date.now().toString().slice(-4)}` };
    mockContacts = [...mockContacts, newContact];
    return newContact;
  },

  async deleteEmergencyContact(contactId) {
    mockContacts = mockContacts.filter((c) => c.id !== contactId);
    return null;
  },

  // Preferences
  async getPreferences() {
    return { ...mockPreferences };
  },

  async updatePreferences(prefs) {
    mockPreferences = { ...mockPreferences, ...prefs };
    return { ...mockPreferences };
  },

  // Train Catalog
  async searchTrains(params = {}) {
    const { origin = 'NDLS', destination = 'MMCT' } = params;
    let list = MOCK_TRAINS.filter(
      (t) =>
        t.fromStation.code.toUpperCase() === origin.toUpperCase() &&
        t.toStation.code.toUpperCase() === destination.toUpperCase()
    );

    if (list.length === 0) {
      const orig = STATIONS.find((s) => s.code.toUpperCase() === origin.toUpperCase()) || STATIONS[0];
      const dest = STATIONS.find((s) => s.code.toUpperCase() === destination.toUpperCase()) || STATIONS[1];
      list = MOCK_TRAINS.map((t, idx) => ({
        ...t,
        id: `${t.id}_${idx}`,
        trainId: `trn_${t.number}`,
        trainNumber: t.number,
        trainName: t.name,
        originStationCode: orig.code,
        originStationName: orig.name,
        destinationStationCode: dest.code,
        destinationStationName: dest.name,
        availableClasses: t.classes.map((c) => c.travelClass),
        classAvailabilities: t.classes.map((c) => ({
          travelClass: c.travelClass,
          availableSeats: c.availableSeats || 24,
          racSeats: c.racSeats || 4,
          waitlistCount: c.waitlistCount || 0,
          status: c.status || 'AVAILABLE',
          fare: c.fare || 1850
        }))
      }));
    }

    return list.map((t) => {
      const orig = t.fromStation || STATIONS.find((s) => s.code === (t.originStationCode || origin)) || STATIONS[0];
      const dest = t.toStation || STATIONS.find((s) => s.code === (t.destinationStationCode || destination)) || STATIONS[1];
      const trainNum = t.trainNumber || t.number || '12952';
      const trainNm = t.trainName || t.name || 'Express Train';

      return {
        ...t,
        id: t.id || `TR-${trainNum}`,
        trainId: t.trainId || `trn_${trainNum}`,
        trainNumber: trainNum,
        number: trainNum,
        trainName: trainNm,
        name: trainNm,
        type: t.type || 'SUPERFAST',
        trainType: t.type || 'SUPERFAST',
        fromStation: orig,
        toStation: dest,
        originStationCode: orig.code,
        originStationName: orig.name,
        destinationStationCode: dest.code,
        destinationStationName: dest.name,
        departureTime: t.departureTime || '16:55',
        arrivalTime: t.arrivalTime || '08:35',
        duration: t.duration || '15h 40m',
        durationMinutes: t.durationMinutes || 940,
        classes: t.classes || [
          { travelClass: '3A', fare: 2450, status: 'AVAILABLE', availableSeats: 42, confirmationProbability: 100 },
          { travelClass: '2A', fare: 3480, status: 'AVAILABLE', availableSeats: 12, confirmationProbability: 100 }
        ],
        availableClasses: t.availableClasses || (t.classes ? t.classes.map((c) => c.travelClass) : ['1A', '2A', '3A', 'SL']),
        classAvailabilities: t.classAvailabilities || (t.classes ? t.classes.map((c) => ({
          travelClass: c.travelClass,
          availableSeats: c.availableSeats || 24,
          racSeats: c.racSeats || 0,
          waitlistCount: c.waitlistCount || 0,
          status: c.status || 'AVAILABLE',
          fare: c.fare || 2450.0
        })) : [
          { travelClass: '3A', availableSeats: 42, racSeats: 0, waitlistCount: 0, status: 'AVAILABLE', fare: 2450.0 },
          { travelClass: '2A', availableSeats: 12, racSeats: 0, waitlistCount: 0, status: 'AVAILABLE', fare: 3480.0 }
        ])
      };
    });
  },

  async getStations(query = '') {
    const q = (query || '').toLowerCase().trim();
    if (!q) return STATIONS;
    return STATIONS.filter(
      (s) =>
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q)
    );
  },

  async getSeatAvailability(params) {
    return {
      trainId: params.trainId || 'trn_12952',
      travelDate: params.travelDate || '2026-09-01',
      travelClass: params.travelClass || '3A',
      totalCapacity: 360,
      availableSeats: 24,
      racAvailable: 0,
      waitlistCount: 0,
      status: 'AVAILABLE',
      baseFare: 2100.0,
      dynamicFare: 2450.0
    };
  },

  async holdSeats(payload) {
    const holdRef = `HLD-${Math.floor(100000 + Math.random() * 900000)}-X${Math.floor(10 + Math.random() * 90)}`;
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    const data = {
      holdReference: holdRef,
      trainId: payload.trainId,
      travelDate: payload.travelDate,
      travelClass: payload.travelClass,
      seatCount: payload.seatCount || 1,
      expiresAt
    };
    mockHeldSeats.set(holdRef, data);
    return data;
  },

  async releaseSeatHold(holdReference) {
    mockHeldSeats.delete(holdReference);
    return null;
  },

  async getWaitlistStatus(pnr) {
    return {
      pnr: pnr || '4820193850',
      bookingStatus: 'WL/14',
      currentStatus: 'WL/2',
      confirmationProbability: 0.88,
      probabilityDescription: 'High Chance of Confirmation'
    };
  },

  // Booking Handlers
  async createBooking(payload) {
    const pnr = `48${Math.floor(10000000 + Math.random() * 90000000)}`;
    const newBooking = {
      id: `bkg_${Math.random().toString(36).substring(2, 10)}`,
      pnr,
      userId: mockUser.id,
      trainNumber: payload.trainNumber || '12952',
      trainName: payload.trainName || 'Mumbai Rajdhani Express',
      originStationCode: payload.originStationCode || 'NDLS',
      destinationStationCode: payload.destinationStationCode || 'MMCT',
      travelDate: payload.travelDate || '2026-09-01',
      travelClass: payload.travelClass || '3A',
      quota: payload.quota || 'GENERAL',
      totalFare: payload.totalFare || 2450.0,
      status: 'CONFIRMED',
      passengers: (payload.passengers || []).map((p, idx) => ({
        id: `pas_${idx + 1}`,
        fullName: p.fullName || p.name,
        age: p.age,
        gender: p.gender,
        berthPreference: p.berthPreference,
        allocatedCoach: 'B3',
        allocatedSeatNumber: String(20 + idx),
        allocatedBerth: p.berthPreference || 'LOWER',
        bookingStatus: 'CNF'
      })),
      createdAt: new Date().toISOString()
    };
    mockBookings = [newBooking, ...mockBookings];
    return newBooking;
  },

  async getBookingByPnr(pnr) {
    const cleanPnr = (pnr || '').replace(/[\s-]/g, '');
    const found = mockBookings.find((b) => b.pnr?.replace(/[\s-]/g, '') === cleanPnr);
    if (found) {
      return {
        pnr: found.pnr,
        trainNumber: found.trainNumber,
        trainName: found.trainName,
        travelDate: found.travelDate,
        originStation: found.originStationCode,
        destinationStation: found.destinationStationCode,
        overallStatus: found.status,
        chartStatus: 'CHART_NOT_PREPARED',
        passengers: found.passengers.map((p) => ({
          passengerName: p.fullName,
          bookingStatus: p.bookingStatus || 'CNF',
          currentStatus: `${p.bookingStatus || 'CNF'} / ${p.allocatedCoach || 'B3'} / ${p.allocatedSeatNumber || '21'} / ${p.allocatedBerth || 'LB'}`
        }))
      };
    }
    return {
      pnr: cleanPnr,
      trainNumber: '12952',
      trainName: 'Mumbai Rajdhani Express',
      travelDate: '2026-09-01',
      originStation: 'NDLS',
      destinationStation: 'MMCT',
      overallStatus: 'CONFIRMED',
      chartStatus: 'CHART_NOT_PREPARED',
      passengers: [
        {
          passengerName: 'Alex Morgan',
          bookingStatus: 'CNF',
          currentStatus: 'CNF / B3 / 21 / LB'
        }
      ]
    };
  },

  async getUserBookings(page = 0, size = 10) {
    const start = page * size;
    const content = mockBookings.slice(start, start + size);
    return {
      content,
      page,
      size,
      totalElements: mockBookings.length,
      totalPages: Math.ceil(mockBookings.length / size) || 1,
      first: page === 0,
      last: start + size >= mockBookings.length
    };
  },

  async cancelBooking(pnr, reason = 'Trip plan altered') {
    const index = mockBookings.findIndex((b) => b.pnr === pnr);
    if (index !== -1) {
      mockBookings[index] = {
        ...mockBookings[index],
        status: 'CANCELLED'
      };
    }
    return {
      cancellationId: `cnl_${Date.now().toString(36)}`,
      pnr,
      cancellationStatus: 'CANCELLED',
      cancellationCharge: 240.0,
      refundAmount: 2210.0,
      reason,
      cancelledAt: new Date().toISOString()
    };
  },

  // Payment Handlers
  async initiatePayment(payload) {
    return {
      paymentId: `pay_internal_${Date.now().toString().slice(-4)}`,
      gatewayOrderId: `order_${Math.random().toString(36).substring(2, 12)}`,
      amount: payload.amount || 2450.0,
      currency: payload.currency || 'INR',
      paymentGateway: payload.paymentGateway || 'RAZORPAY',
      gatewayKey: 'rzp_test_RailConnect2026MockKey'
    };
  },

  async verifyPayment(payload) {
    return {
      id: payload.paymentId,
      bookingId: `bkg_${Date.now().toString().slice(-6)}`,
      pnr: '4820193850',
      amount: 2450.0,
      status: 'SUCCESS',
      gatewayPaymentId: payload.gatewayPaymentId || `pay_${Date.now()}`,
      paymentMethod: 'UPI',
      completedAt: new Date().toISOString()
    };
  },

  async processRefund(payload) {
    return {
      refundId: `ref_${Date.now().toString().slice(-6)}`,
      paymentId: payload.paymentId,
      amount: payload.amount,
      status: 'PROCESSED',
      reason: payload.reason,
      processedAt: new Date().toISOString()
    };
  },

  // Notifications
  async getNotifications(page = 0, size = 10) {
    const start = page * size;
    return {
      content: mockNotifications.slice(start, start + size),
      page,
      size,
      totalElements: mockNotifications.length,
      totalPages: Math.ceil(mockNotifications.length / size) || 1
    };
  },

  async markNotificationRead(id) {
    mockNotifications = mockNotifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    return null;
  },

  // Feedback
  async submitFeedback(payload) {
    return {
      id: `rev_${Date.now().toString().slice(-6)}`,
      ...payload,
      createdAt: new Date().toISOString()
    };
  },

  async getTrainRatings(trainId) {
    return {
      trainId,
      averageOverallRating: 4.8,
      averageCleanliness: 4.9,
      averagePunctuality: 4.7,
      averageFood: 4.5,
      averageStaff: 4.8,
      totalReviewsCount: 1284
    };
  },

  // AI Service
  async chatWithAI(message, sessionId) {
    return {
      sessionId: sessionId || `chat_session_${Date.now()}`,
      reply: `RailConnect AI Concierge: Based on live operational telemetry, **12952 Mumbai Rajdhani Express** is the optimal choice for your schedule with 96% punctuality record and 24 confirmed 3A seats.`,
      suggestedActions: [
        { title: 'Book Rajdhani Express', action: 'NAVIGATE_BOOKING', params: { trainNumber: '12952' } },
        { title: 'Check Tejas Express', action: 'SEARCH_TRAIN', params: { trainNumber: '12954' } }
      ]
    };
  },

  async getPricePrediction(params = {}) {
    const travelClass = params.travelClass || '3A';
    const baseFare = travelClass === '1A' ? 4500 : travelClass === '2A' ? 3480 : 2450;
    return {
      currentFare: baseFare,
      predictedFareTrend: 'RISING',
      predictedFareIn7Days: Math.round(baseFare * 1.18),
      recommendedAction: 'BOOK_NOW_BEST_PRICE',
      demandFactor: 1.35
    };
  },

  async getDelayPrediction(trainNumber) {
    return {
      trainNumber: trainNumber || '12952',
      estimatedDelayMinutes: 5,
      onTimeProbability: 0.94,
      historicalPunctualityPercent: 96.2,
      riskFactors: ['Light fog near Kota junction']
    };
  }
};

export default mockFallback;
