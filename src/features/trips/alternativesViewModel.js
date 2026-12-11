/**
 * Alternative journeys view model.
 *
 * The backend ranks alternatives deterministically. This module's job is to present that ranking
 * honestly, and specifically to stop two things going wrong in the UI:
 *
 *   1. **An expired quote shown as bookable.** A fare or seat count is a point-in-time observation.
 *      A quote past its `expiresAt` must be marked expired, not silently displayed as current — the
 *      passenger would act on a price or seat that no longer exists.
 *   2. **A fabricated booking success.** This platform does not modify an existing booking; the
 *      handoff opens the standard flow. The UI must never imply the change has been made.
 */

/** How an option's quote stands relative to its expiry. */
export const QUOTE_STATE = {
  VALID: 'VALID',
  EXPIRING: 'EXPIRING',
  EXPIRED: 'EXPIRED',
  UNKNOWN: 'UNKNOWN',
};

/** Below this many milliseconds remaining, a quote is flagged as expiring. */
export const EXPIRING_THRESHOLD_MS = 2 * 60 * 1000;

/**
 * Determines a quote's state.
 *
 * An absent or unparseable `expiresAt` yields UNKNOWN rather than VALID: a quote whose validity
 * cannot be established must not be presented as safely bookable.
 */
export function resolveQuoteState(expiresAt, now = Date.now()) {
  if (!expiresAt) return QUOTE_STATE.UNKNOWN;
  const expiry = Date.parse(expiresAt);
  if (Number.isNaN(expiry)) return QUOTE_STATE.UNKNOWN;

  const remaining = expiry - now;
  if (remaining <= 0) return QUOTE_STATE.EXPIRED;
  if (remaining <= EXPIRING_THRESHOLD_MS) return QUOTE_STATE.EXPIRING;
  return QUOTE_STATE.VALID;
}

/**
 * Formats the time remaining on a quote.
 *
 * @returns {string|null} e.g. "8m 30s", or null when there is nothing to count down
 */
export function formatRemaining(expiresAt, now = Date.now()) {
  if (!expiresAt) return null;
  const expiry = Date.parse(expiresAt);
  if (Number.isNaN(expiry)) return null;

  const remaining = expiry - now;
  if (remaining <= 0) return null;

  const totalSeconds = Math.floor(remaining / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `${seconds}s`;
  return `${minutes}m ${seconds}s`;
}

/**
 * Formats the arrival delta for display.
 *
 * The wording matters: arriving 20 minutes later than the original is a materially different
 * proposition from arriving 20 minutes earlier, and a bare "+20" is easy to misread.
 */
export function formatArrivalDelta(arrivalDeltaMinutes) {
  if (arrivalDeltaMinutes === null || arrivalDeltaMinutes === undefined) return null;
  if (arrivalDeltaMinutes === 0) return 'Same arrival time';
  if (arrivalDeltaMinutes > 0) return `${arrivalDeltaMinutes} min later`;
  return `${Math.abs(arrivalDeltaMinutes)} min earlier`;
}

/** Formats a fare, stating plainly when it is unavailable rather than showing a zero. */
export function formatFare(fare) {
  if (fare === null || fare === undefined || fare === '') return 'Fare unavailable';
  const amount = typeof fare === 'string' ? Number.parseFloat(fare) : fare;
  if (Number.isNaN(amount)) return 'Fare unavailable';
  return `₹${amount.toLocaleString('en-IN')}`;
}

/**
 * Builds display cards from the ranked options.
 *
 * Preserves the backend's order. Re-sorting here would let the UI disagree with the deterministic
 * ranking, and a passenger comparing two screens would see different "best" options.
 */
export function buildAlternativeCards(options, now = Date.now()) {
  if (!Array.isArray(options)) return [];

  return options.map((option, index) => {
    const quoteState = resolveQuoteState(option.expiresAt, now);
    return {
      // The backend's rank, shown so the order is explained rather than implied.
      rank: index + 1,
      trainNumber: option.trainNumber,
      trainName: option.trainName,
      origin: option.origin,
      destination: option.destination,
      departureTime: option.departureTime || null,
      arrivalTime: option.arrivalTime || null,
      durationLabel: formatDuration(option.totalDuration),
      arrivalDeltaLabel: formatArrivalDelta(option.arrivalDelta),
      transfersLabel:
        option.transfers === 0
          ? 'Direct'
          : `${option.transfers} ${option.transfers === 1 ? 'change' : 'changes'}`,
      travelClass: option.travelClass || null,
      fareLabel: formatFare(option.fare),
      availabilityStatus: option.availabilityStatus || null,
      confirmed: Boolean(
        (option.confirmedSeats && option.confirmedSeats > 0) ||
          String(option.availabilityStatus).toUpperCase() === 'AVAILABLE'
      ),
      // An expired quote is not bookable. The card is still shown so the passenger can see what was
      // offered, but it cannot be acted on.
      bookable: quoteState === QUOTE_STATE.VALID || quoteState === QUOTE_STATE.EXPIRING,
      quoteState,
      remainingLabel: formatRemaining(option.expiresAt, now),
      sourceAsOf: option.sourceAsOf || null,
      reasons: Array.isArray(option.rankReasons) ? option.rankReasons : [],
    };
  });
}

/** Formats an ISO-8601 duration or a minutes count. */
export function formatDuration(duration) {
  if (!duration) return null;
  // The backend sends ISO-8601 (PT5H20M) from a Duration.
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?$/.exec(duration);
  if (match) {
    const hours = Number.parseInt(match[1] || '0', 10);
    const minutes = Number.parseInt(match[2] || '0', 10);
    if (hours && minutes) return `${hours}h ${minutes}m`;
    if (hours) return `${hours}h`;
    return `${minutes}m`;
  }
  return duration;
}

/**
 * The handoff presentation.
 *
 * States explicitly that no change has been made. A passenger who believes their booking was
 * modified when it was not will miss their train.
 */
export function buildHandoffView(handoff) {
  if (!handoff || handoff.available === false) {
    return {
      available: false,
      reason: handoff?.rejectionReason || 'This change cannot be prepared right now.',
      url: null,
      // Never true: the platform does not modify bookings.
      bookingModified: false,
    };
  }

  return {
    available: true,
    mode: handoff.mode || 'OFFICIAL_HANDOFF',
    url: handoff.url,
    message:
      handoff.message ||
      'Continue in the booking flow to complete this change. Your existing booking is unchanged until you do.',
    // Stated as a fact the UI can rely on, rather than inferred from the mode string.
    bookingModified: false,
  };
}

export default {
  QUOTE_STATE,
  EXPIRING_THRESHOLD_MS,
  resolveQuoteState,
  formatRemaining,
  formatArrivalDelta,
  formatFare,
  formatDuration,
  buildAlternativeCards,
  buildHandoffView,
};
