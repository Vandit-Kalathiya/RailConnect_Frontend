/**
 * Session cleanup.
 *
 * Clears every storage key that holds user data when a session ends. This exists as one module
 * because the previous approach — clearing four keys inside the token manager — left three behind:
 *
 *   - `railconnect_ai_chat_sessions_v1`  AI chat history, which can contain PNRs and journey details
 *   - `rc_booking_session`               trip and booking data
 *   - `railconnect_idem_*`               payment idempotency keys
 *
 * On a shared device the next person to open the app could read the previous passenger's chat
 * history and booking. A list of keys maintained at each call site drifts the moment a feature adds
 * storage, so the keys are declared once here and a test asserts every known key is covered.
 */

import ENV_CONFIG from '../config/env.config.js';

/** Every localStorage key that holds user data. */
export const USER_DATA_KEYS = [
  ENV_CONFIG.STORAGE_KEYS.ACCESS_TOKEN,
  ENV_CONFIG.STORAGE_KEYS.REFRESH_TOKEN,
  ENV_CONFIG.STORAGE_KEYS.USER_PROFILE,
  ENV_CONFIG.STORAGE_KEYS.AUTH_TIMESTAMP,
  ENV_CONFIG.STORAGE_KEYS.SAVED_PREFERENCES,
  ENV_CONFIG.STORAGE_KEYS.AI_CHAT_SESSIONS,
];

/** Session-scoped keys holding user data. */
export const USER_DATA_SESSION_KEYS = [
  ENV_CONFIG.STORAGE_KEYS.BOOKING_SESSION,
];

/**
 * Keys deliberately NOT cleared on logout.
 *
 * Stated explicitly so their absence from the list above is a decision rather than an oversight:
 *   - DEVICE_ID          an opaque device identifier, not personal data, and re-issuing it on every
 *                        logout would defeat device recognition
 *   - FEATURE_LIVE_BACKEND  a developer environment toggle, not user data
 */
export const PRESERVED_KEYS = [
  ENV_CONFIG.STORAGE_KEYS.DEVICE_ID,
  ENV_CONFIG.STORAGE_KEYS.FEATURE_LIVE_BACKEND,
];

/**
 * Removes every key with the given prefix from a storage object.
 *
 * Needed for payment idempotency keys, where one key exists per booking, so the set cannot be
 * enumerated in advance.
 *
 * @returns {number} how many keys were removed
 */
export function clearByPrefix(storage, prefix) {
  if (!storage || !prefix) return 0;
  let removed = 0;
  try {
    // Collect first: removing while iterating a live Storage shifts the indices.
    const toRemove = [];
    for (let i = 0; i < storage.length; i += 1) {
      const key = storage.key(i);
      if (key && key.startsWith(prefix)) toRemove.push(key);
    }
    toRemove.forEach((key) => {
      storage.removeItem(key);
      removed += 1;
    });
  } catch {
    // Storage can throw when unavailable (private mode, quota). Cleanup is best-effort: failing to
    // clear must not break logout, which would leave the user unable to sign out at all.
  }
  return removed;
}

/**
 * Clears all user data from localStorage and sessionStorage.
 *
 * Best-effort by design: if storage is unavailable, logout must still complete. Leaving a user
 * signed in because cleanup failed would be worse than the residual data.
 *
 * @returns {{ localKeys: number, sessionKeys: number, prefixedKeys: number }}
 */
export function clearUserData() {
  const result = { localKeys: 0, sessionKeys: 0, prefixedKeys: 0 };

  try {
    USER_DATA_KEYS.forEach((key) => {
      if (key) {
        window.localStorage.removeItem(key);
        result.localKeys += 1;
      }
    });
    result.prefixedKeys = clearByPrefix(
      window.localStorage,
      ENV_CONFIG.STORAGE_KEYS.PAYMENT_IDEMPOTENCY_PREFIX
    );
  } catch {
    // Ignore: storage unavailable.
  }

  try {
    USER_DATA_SESSION_KEYS.forEach((key) => {
      if (key) {
        window.sessionStorage.removeItem(key);
        result.sessionKeys += 1;
      }
    });
    // Payment idempotency keys live in sessionStorage.
    result.prefixedKeys += clearByPrefix(
      window.sessionStorage,
      ENV_CONFIG.STORAGE_KEYS.PAYMENT_IDEMPOTENCY_PREFIX
    );
  } catch {
    // Ignore: storage unavailable.
  }

  return result;
}

export default { clearUserData, clearByPrefix, USER_DATA_KEYS, USER_DATA_SESSION_KEYS, PRESERVED_KEYS };
