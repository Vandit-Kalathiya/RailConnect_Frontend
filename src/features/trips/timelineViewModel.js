/**
 * Timeline view model.
 *
 * Turns the backend timeline into what a passenger needs to read: ordered milestones, each with its
 * own time-kind and provenance. The transformation is pure and lives here rather than in the
 * component so it can be tested without rendering.
 *
 * Three rules, each from a specific failure:
 *
 *   1. An ESTIMATED time is never displayed as if it were ACTUAL. A predicted arrival presented as
 *      observed fact is how a passenger misses a train.
 *   2. Milestones are ordered by when they happened, but two milestones at the same instant must not
 *      swap between renders, so ordering falls back to the declared milestone order.
 *   3. A disruption is shown with its `asOf`, because "delayed 40 minutes" without a timestamp is
 *      unactionable — the passenger cannot tell whether it still applies.
 */

/** Time kinds the backend reports. */
export const TIME_KIND = {
  SCHEDULED: 'SCHEDULED',
  ACTUAL: 'ACTUAL',
  ESTIMATED: 'ESTIMATED',
};

/** Display order for milestones that share an instant. */
const MILESTONE_ORDER = [
  'BOOKING_CONFIRMED',
  'TICKET_ISSUED',
  'CHECK_IN_OPEN',
  'DEPARTURE_REMINDER',
  'ARRIVED_AT_STATION',
  'BOARDING_STARTED',
  'DEPARTED',
  'EN_ROUTE',
  'DELAY_REPORTED',
  'PLATFORM_CHANGED',
  'ARRIVAL_REMINDER',
  'ARRIVED',
  'JOURNEY_COMPLETED',
  'CANCELLED',
];

/**
 * Labels a time kind for display.
 *
 * An estimated time carries an explicit marker; an actual time does not need one.
 */
export function timeKindLabel(timeKind) {
  switch (timeKind) {
    case TIME_KIND.ACTUAL:
      return 'Actual';
    case TIME_KIND.ESTIMATED:
      return 'Estimated';
    case TIME_KIND.SCHEDULED:
      return 'Scheduled';
    default:
      // An unrecognised kind is surfaced rather than hidden: silently treating it as actual would
      // present an unknown-certainty time as fact.
      return 'Unknown';
  }
}

/** Whether a time should be presented with a caveat about its certainty. */
export function isProvisional(timeKind) {
  return timeKind !== TIME_KIND.ACTUAL;
}

/**
 * Normalizes the timeline payload into display items.
 *
 * @param {Array} items raw items from the timeline endpoint
 * @returns {Array} ordered display items
 */
export function buildTimelineView(items) {
  if (!Array.isArray(items)) return [];

  return items
    .filter((item) => item && item.milestone)
    .map((item) => ({
      milestone: item.milestone,
      label: humanize(item.milestone),
      timeKind: item.timeKind || TIME_KIND.SCHEDULED,
      timeKindLabel: timeKindLabel(item.timeKind),
      provisional: isProvisional(item.timeKind),
      occurredAt: item.occurredAt || null,
      stationCode: item.stationCode || null,
      platform: item.platform || null,
      description: item.description || null,
      source: item.source || null,
      sourceAsOf: item.sourceAsOf || null,
      version: typeof item.version === 'number' ? item.version : 0,
    }))
    .sort(compareItems);
}

/**
 * Orders timeline items.
 *
 * Sorted by time, then by the declared milestone order so two milestones at the same instant keep a
 * stable position. Without the tie-break the order could differ between renders, which looks like
 * the timeline is rearranging itself.
 */
function compareItems(a, b) {
  const aTime = a.occurredAt ? Date.parse(a.occurredAt) : Number.MAX_SAFE_INTEGER;
  const bTime = b.occurredAt ? Date.parse(b.occurredAt) : Number.MAX_SAFE_INTEGER;
  if (aTime !== bTime) return aTime - bTime;

  const aOrder = MILESTONE_ORDER.indexOf(a.milestone);
  const bOrder = MILESTONE_ORDER.indexOf(b.milestone);
  const aRank = aOrder === -1 ? MILESTONE_ORDER.length : aOrder;
  const bRank = bOrder === -1 ? MILESTONE_ORDER.length : bOrder;
  if (aRank !== bRank) return aRank - bRank;

  // A final comparison so the order is total.
  return a.milestone.localeCompare(b.milestone);
}

/** Turns SCREAMING_SNAKE into readable text. */
export function humanize(value) {
  if (!value) return '';
  return value
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Builds the disruption banner.
 *
 * Returns null when there is no disruption, so the caller renders nothing rather than an empty
 * banner claiming there is no disruption — which would be a claim the data does not support.
 *
 * @param {object|null} disruption the disruption fact from the journey context
 * @param {number} [now] current time, injectable for tests
 */
export function buildDisruptionBanner(disruption, now = Date.now()) {
  if (!disruption || disruption.available === false || !disruption.value) {
    return null;
  }

  const { type, severity, description, observedAt } = disruption.value;
  const observedAtMs = observedAt ? Date.parse(observedAt) : null;

  return {
    type: type || 'DISRUPTION',
    severity: (severity || 'STANDARD').toUpperCase(),
    description: description || null,
    asOf: observedAt || null,
    // A disruption with no observation time cannot be judged current, so it is flagged rather than
    // presented as live.
    isTimed: observedAtMs !== null && !Number.isNaN(observedAtMs),
    ageMs: observedAtMs !== null && !Number.isNaN(observedAtMs) ? now - observedAtMs : null,
    // A disruption is time-sensitive: it must be visually distinct, not one card among many.
    urgent: severity === 'TIME_SENSITIVE' || severity === 'CRITICAL',
  };
}

/**
 * Whether polling should continue for a journey.
 *
 * Polling a completed journey wastes battery and backend capacity for data that will not change, so
 * the caller stops once the journey reaches a terminal milestone.
 */
export function shouldKeepPolling(items) {
  if (!Array.isArray(items) || items.length === 0) return true;
  return !items.some(
    (item) => item && (item.milestone === 'JOURNEY_COMPLETED' || item.milestone === 'CANCELLED')
  );
}

export default {
  TIME_KIND,
  timeKindLabel,
  isProvisional,
  buildTimelineView,
  buildDisruptionBanner,
  shouldKeepPolling,
  humanize,
};
