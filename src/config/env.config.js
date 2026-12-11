/**
 * Application & Environment Configuration & Feature Flags
 * Centralizes all gateway endpoints, timeouts, WebSocket URLs, local storage keys,
 * and feature flag toggles.
 */

const getEnvVar = (key, defaultValue) => {
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    return import.meta.env[key] !== undefined ? import.meta.env[key] : defaultValue;
  }
  return defaultValue;
};

// Check runtime override in localStorage first, then fallback to env variable
const checkLiveBackendFlag = () => {
  if (typeof window !== 'undefined' && window.localStorage) {
    const override = window.localStorage.getItem('rc_feature_live_backend');
    if (override !== null) {
      return override === 'true';
    }
  }
  return getEnvVar('VITE_USE_LIVE_BACKEND', 'true') === 'true';
};

export const ENV_CONFIG = {
  // Feature Flag: Always use live backend connected to API Gateway
  get USE_LIVE_BACKEND() {
    return checkLiveBackendFlag();
  },

  // Central API Gateway Base URL (Port 4000)
  API_BASE_URL: getEnvVar('VITE_API_BASE_URL', 'http://localhost:4000'),

  // Simulation Service Base URL (Always routed through Central API Gateway on Port 4000)
  SIMULATION_API_URL: getEnvVar('VITE_SIMULATION_API_URL', getEnvVar('VITE_API_BASE_URL', 'http://localhost:4000')),

  // WebSocket STOMP Endpoints (Always routed through Central API Gateway on Port 4000)
  WS_BROKER_URL: getEnvVar('VITE_WS_BROKER_URL', 'ws://localhost:4000/ws-notify'),
  WS_SOCKJS_URL: getEnvVar('VITE_WS_SOCKJS_URL', 'http://localhost:4000/ws-notify'),
  WS_SIMULATION_URL: getEnvVar('VITE_WS_SIMULATION_URL', 'http://localhost:4000/ws/simulation'),

  // Network & Request Timeouts
  REQUEST_TIMEOUT_MS: 15000,
  WS_RECONNECT_DELAY_MS: 5000,
  WS_HEARTBEAT_INCOMING_MS: 10000,
  WS_HEARTBEAT_OUTGOING_MS: 10000,

  // Local Storage & Session Keys
  STORAGE_KEYS: {
    ACCESS_TOKEN: 'rc_access_token',
    REFRESH_TOKEN: 'rc_refresh_token',
    USER_PROFILE: 'rc_user_profile',
    DEVICE_ID: 'rc_device_id',
    SAVED_PREFERENCES: 'rc_user_prefs',
    AUTH_TIMESTAMP: 'rc_auth_timestamp',
    FEATURE_LIVE_BACKEND: 'rc_feature_live_backend',
    // Session-scoped, but still user data that must not outlive the session.
    BOOKING_SESSION: 'rc_booking_session',
    // AI chat history can contain PNRs and journey details, so it is cleared on logout.
    AI_CHAT_SESSIONS: 'railconnect_ai_chat_sessions_v1',
    // Prefix for payment idempotency keys. Cleared by prefix, since one key exists per booking.
    PAYMENT_IDEMPOTENCY_PREFIX: 'railconnect_idem_'
  },

  // Feature Flags & Logging (Mock fallback disabled — strictly use real backend DB responses)
  MOCK_FALLBACK_ENABLED: false,
  ENABLE_REQUEST_LOGGING: getEnvVar('DEV', true),

  /**
   * Helper method to toggle Live Backend mode at runtime
   * @param {boolean} enable
   */
  setLiveBackend(enable) {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem('rc_feature_live_backend', String(enable));
      console.info(`[Feature Flag] Live backend ${enable ? 'ENABLED' : 'DISABLED'}`);
    }
  }
};

export default ENV_CONFIG;
