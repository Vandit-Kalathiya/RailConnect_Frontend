/**
 * Central API Gateway Endpoints Directory
 * Maps every REST service and route prefix according to the microservices gateway routing table.
 */

export const API_ENDPOINTS = {
  // 1. Authentication & Session Security Service (/api/v1/auth)
  AUTH: {
    REGISTER: '/api/v1/auth/register',
    REGISTER_SEND_CODE: '/api/v1/auth/register/send-code',
    REGISTER_VERIFY_CODE: '/api/v1/auth/register/verify-code',
    VERIFY_EMAIL: '/api/v1/auth/verify-email',
    LOGIN: '/api/v1/auth/login',
    MFA_VERIFY: '/api/v1/auth/mfa/verify',
    OTP_REQUEST: '/api/v1/auth/otp/request',
    OTP_VERIFY: '/api/v1/auth/otp/verify',
    REFRESH: '/api/v1/auth/refresh',
    LOGOUT: '/api/v1/auth/logout',
    LOGOUT_ALL: '/api/v1/auth/logout-all',
    SESSIONS: '/api/v1/auth/sessions',
    REVOKE_SESSION: (sessionId) => `/api/v1/auth/sessions/${sessionId}`,
    FORGOT_PASSWORD: '/api/v1/auth/forgot-password',
    RESET_PASSWORD: '/api/v1/auth/reset-password',
    MFA_SETUP: '/api/v1/auth/mfa/setup',
    MFA_CONFIRM: '/api/v1/auth/mfa/confirm',
    MFA_DISABLE: '/api/v1/auth/mfa/disable'
  },

  // 2. User Profile & Saved Entity Management (/api/v1/users)
  USERS: {
    PROFILE: (id) => `/api/v1/users/${id}`,
    PROFILE_PICTURE: (id) => `/api/v1/users/${id}/profile-picture`,
    PASSENGERS: (userId) => `/api/v1/users/${userId}/passengers`,
    PASSENGER_BY_ID: (userId, passengerId) => `/api/v1/users/${userId}/passengers/${passengerId}`,
    ADDRESSES: (userId) => `/api/v1/users/${userId}/addresses`,
    ADDRESS_BY_ID: (userId, addressId) => `/api/v1/users/${userId}/addresses/${addressId}`,
    EMERGENCY_CONTACTS: (userId) => `/api/v1/users/${userId}/emergency-contacts`,
    EMERGENCY_CONTACT_BY_ID: (userId, contactId) => `/api/v1/users/${userId}/emergency-contacts/${contactId}`,
    PREFERENCES: (userId) => `/api/v1/users/${userId}/preferences`
  },

  // 3. Train Catalog, Stations & Inventory Service (/api/v1/*)
  TRAINS: {
    SEARCH: '/api/v1/trains',
    BY_NUMBER: (trainNumber) => `/api/v1/trains/number/${trainNumber}`,
    SCHEDULE: (id) => `/api/v1/trains/${id}/schedule`,
    STATIONS: '/api/v1/stations',
    AVAILABILITY: '/api/v1/availability',
    HOLD_SEATS: '/api/v1/inventory/hold',
    RELEASE_SEAT_HOLD: (holdReference) => `/api/v1/inventory/hold/${holdReference}`,
    WAITLIST: (pnr) => `/api/v1/waitlist/${pnr}`,
    RAC: (pnr) => `/api/v1/rac/${pnr}`
  },

  // 4. Booking & PNR Reservation Service (/api/v1/bookings)
  BOOKINGS: {
    CREATE: '/api/v1/bookings',
    PNR_STATUS: (pnr) => `/api/v1/bookings/pnr/${pnr}`,
    USER_BOOKINGS: '/api/v1/bookings/user',
    CANCEL: (pnr) => `/api/v1/bookings/${pnr}/cancel`
  },

  // 4.1 Intelligent Seat Allocation Engine Service (/api/v1/seat-allocations)
  ALLOCATIONS: {
    PREVIEW: '/api/v1/seat-allocations/preview',
    ALLOCATE: '/api/v1/seat-allocations',
    CONFIRM: (holdRef) => `/api/v1/seat-allocations/confirm/${holdRef}`,
    RELEASE: (holdRef) => `/api/v1/seat-allocations/release/${holdRef}`,
    CANCEL_PASSENGER: (allocId, passId) => `/api/v1/seat-allocations/${allocId}/cancel-passenger/${passId}`,
    COACH_LAYOUT: (trainId, coachId) => `/api/v1/allocations/coaches/${trainId}/${coachId}`
  },

  // 5. Payment, Refund & Gateway Service (/api/v1/payments)
  PAYMENTS: {
    CREATE: '/api/v1/payments',
    INITIATE: '/api/v1/payments/initiate',
    VERIFY: '/api/v1/payments/verify',
    GET_BY_ID: (id) => `/api/v1/payments/${id}`,
    GET_BY_BOOKING_ID: (bookingId) => `/api/v1/payments/booking/${bookingId}`,
    GET_BY_PNR: (pnr) => `/api/v1/payments/pnr/${pnr}`,
    PROVIDERS: '/api/v1/payments/providers',
    REFUND: '/api/v1/payments/refund',
    REFUND_BY_ID: (id) => `/api/v1/payments/${id}/refunds`,
    GET_REFUNDS_BY_ID: (id) => `/api/v1/payments/${id}/refunds`
  },

  // 6. Notification & Device Token Service (/api/v1/notifications)
  NOTIFICATIONS: {
    INBOX: '/api/v1/notifications/inbox',
    UNREAD_COUNT: '/api/v1/notifications/unread-count',
    SYNC: '/api/v1/notifications/sync',
    REALTIME_STATUS: '/api/v1/notifications/realtime/status',
    MARK_READ: (id) => `/api/v1/notifications/${id}/read`,
    MARK_ALL_READ: '/api/v1/notifications/read-all',
    CLEAR_READ: '/api/v1/notifications/clear-read',
    CLEAR_ALL: '/api/v1/notifications/clear-all',
    DELETE: (id) => `/api/v1/notifications/${id}`,
    DEVICE_TOKEN: '/api/v1/notifications/device-token',
    SEND: '/api/v1/notifications/send',
    BROADCAST: '/api/v1/notifications/broadcast'
  },

  // 7. Feedback & Review Service (/api/v1/feedback)
  FEEDBACK: {
    SUBMIT: '/api/v1/feedback',
    TRAIN_RATINGS: (trainId) => `/api/v1/feedback/train/${trainId}/ratings`
  },

  // 8. AI Concierge & Predictive Insights Service (/api/v1/ai)
  AI: {
    CHAT: '/api/v1/ai/chat',
    RECOMMENDATIONS: '/api/v1/ai/recommendations',
    GENERATE_RECOMMENDATIONS: '/api/v1/ai/recommendations/generate',
    PREDICT_PRICE: '/api/v1/ai/predict/price',
    PREDICT_DELAY: '/api/v1/ai/predict/delay',
    DASHBOARD: '/api/v1/ai/analytics/dashboard',
    CONVERSATIONS: '/api/v1/ai/conversations',
    CONVERSATION: (id) => `/api/v1/ai/conversations/${id}`,
    CONVERSATION_MESSAGES: (id) => `/api/v1/ai/conversations/${id}/messages`,
    PROVIDER_STATUS: '/api/v1/ai/providers/status',
    ANALYTICS_INSIGHTS: '/api/v1/ai/analytics/insights'
  },

  // 9. Real-Time Proactive Engagement & Recommendations Service (/api/v1/recommendations)
  ENGAGEMENT: {
    RECOMMENDATIONS_ME: '/api/v1/recommendations/me',
    IMPRESSION: (id) => `/api/v1/recommendations/${id}/impression`,
    CLICK: (id) => `/api/v1/recommendations/${id}/click`,
    DISMISS: (id) => `/api/v1/recommendations/${id}/dismiss`,
    EXPLANATION: (id) => `/api/v1/recommendations/${id}/explanation`
  }
};

export default API_ENDPOINTS;
