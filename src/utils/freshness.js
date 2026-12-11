/**
 * Data freshness.
 *
 * Every value the app shows from the backend was true at some past moment, and the gap between then
 * and now is what decides whether it can be acted on. A delay figure from six hours ago looks
 * identical to a current one on screen, which is exactly the problem this solves: the badge makes
 * the age visible so a passenger or operator can judge it.
 *
 * The four states are deliberately distinct:
 *   LIVE     a realtime stream is pushing updates
 *   CACHED   fetched recently and within its useful life
 *   STALE    fetched, but old enough that acting on it may be wrong
 *   UNKNOWN  the age cannot be determined
 *
 * UNKNOWN is not treated as fresh. If the app does not know how old a value is, it must not imply
 * that the value is current — that is the same rule the backend applies to its own facts.
 */

export const FRESHNESS = {
  LIVE: 'LIVE',
  CACHED: 'CACHED',
  STALE: 'STALE',
  UNKNOWN: 'UNKNOWN',
};

/**
 * Thresholds, in milliseconds, above which a fetched value is stale.
 *
 * Per-domain because the useful life of a value differs: seat availability changes in seconds, a
 * timetable in days.
 */
export const FRESHNESS_THRESHOLDS_MS = {
  availability: 30 * 1000,
  liveStatus: 2 * 60 * 1000,
  journey: 5 * 60 * 1000,
  station: 24 * 60 * 60 * 1000,
  analytics: 15 * 60 * 1000,
  default: 5 * 60 * 1000,
};

/**
 * Determines the freshness of a value.
 *
 * @param {object} params
 * @param {string|number|Date|null} params.asOf when the value was observed
 * @param {boolean} [params.isLive] whether a realtime stream is currently feeding this value
 * @param {string} [params.domain] which threshold set to apply
 * @param {number} [params.now] current time, injectable for tests
 * @returns {string} one of FRESHNESS
 */
export function resolveFreshness({ asOf, isLive = false, domain = 'default', now = Date.now() } = {}) {
  // A live stream is authoritative regardless of the last fetch time: the value is being updated.
  if (isLive) return FRESHNESS.LIVE;

  const observedAt = toTimestamp(asOf);
  // No timestamp means the age is unknown. Reporting CACHED here would claim a currency the app
  // cannot substantiate.
  if (observedAt === null) return FRESHNESS.UNKNOWN;

  const threshold = FRESHNESS_THRESHOLDS_MS[domain] ?? FRESHNESS_THRESHOLDS_MS.default;
  const age = now - observedAt;

  // A timestamp in the future means clock skew between client and server. The value is not stale,
  // but it is not trustworthy either, so it is reported as unknown rather than fresh.
  if (age < 0) return FRESHNESS.UNKNOWN;

  return age <= threshold ? FRESHNESS.CACHED : FRESHNESS.STALE;
}

/**
 * Formats an observation time for display.
 *
 * @returns {string|null} a local time string, or null when there is nothing to show
 */
export function formatAsOf(asOf) {
  const observedAt = toTimestamp(asOf);
  if (observedAt === null) return null;

  const date = new Date(observedAt);
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const time = date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  // Today's values are the common case, so the date is omitted to keep the badge short.
  return sameDay ? time : `${date.toLocaleDateString()} ${time}`;
}

/**
 * Coerces the several shapes a backend timestamp arrives in.
 *
 * @returns {number|null} epoch milliseconds, or null when unparseable
 */
export function toTimestamp(asOf) {
  if (asOf === null || asOf === undefined || asOf === '') return null;
  if (asOf instanceof Date) {
    const t = asOf.getTime();
    return Number.isNaN(t) ? null : t;
  }
  if (typeof asOf === 'number') {
    // Seconds are occasionally sent where milliseconds are expected; a value below this bound is
    // far more likely to be seconds than a date in 1970.
    return asOf < 1e12 ? asOf * 1000 : asOf;
  }
  const parsed = Date.parse(asOf);
  return Number.isNaN(parsed) ? null : parsed;
}

export default { FRESHNESS, FRESHNESS_THRESHOLDS_MS, resolveFreshness, formatAsOf, toTimestamp };
