/**
 * Resilient Client-Side Idempotency Key Manager
 *
 * Implements strict financial idempotency rules:
 * - One logical payment attempt MUST reuse the same idempotency key.
 * - Double clicks, browser retries, or latency timeouts must NOT generate new keys.
 * - New keys are generated only when the user explicitly starts a new payment or resets.
 */

const STORAGE_PREFIX = 'railconnect_idem_';

function generateUUID() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export class IdempotencyManager {
  /**
   * Retrieves an existing idempotency key for this booking or generates a fresh stable key.
   * @param {string} bookingId - Canonical booking identifier
   * @returns {string} Idempotency key (e.g. `idem_xxxx`)
   */
  static getOrCreateKey(bookingId) {
    if (!bookingId) {
      return `idem_${generateUUID()}`;
    }

    const storageKey = `${STORAGE_PREFIX}${bookingId}`;
    try {
      const existing = sessionStorage.getItem(storageKey);
      if (existing) {
        return existing;
      }
    } catch {
      // Ignore sessionStorage errors in restricted environments
    }

    const newKey = `idem_${generateUUID()}`;
    try {
      sessionStorage.setItem(storageKey, newKey);
    } catch {
      // Ignore
    }
    return newKey;
  }

  /**
   * Invalidates and clears the idempotency key for a booking when payment has reached a terminal outcome
   * or when user explicitly changes parameters and needs a fresh transaction.
   * @param {string} bookingId
   */
  static clearKey(bookingId) {
    if (!bookingId) return;
    try {
      sessionStorage.removeItem(`${STORAGE_PREFIX}${bookingId}`);
    } catch {
      // Ignore
    }
  }

  /**
   * Forces generation of a brand-new idempotency key, replacing any prior key.
   * @param {string} bookingId
   * @returns {string}
   */
  static rotateKey(bookingId) {
    this.clearKey(bookingId);
    return this.getOrCreateKey(bookingId);
  }
}
