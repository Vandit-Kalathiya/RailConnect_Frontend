import test from 'node:test';
import assert from 'node:assert/strict';

import {
  FRESHNESS,
  FRESHNESS_THRESHOLDS_MS,
  resolveFreshness,
  formatAsOf,
  toTimestamp,
} from '../components/../utils/freshness.js';

const NOW = Date.parse('2026-12-09T10:00:00Z');
const minutesAgo = (n) => new Date(NOW - n * 60 * 1000).toISOString();

test('Freshness: a live stream is reported live regardless of fetch time', () => {
  // The value is being updated, so the last fetch time is not the relevant age.
  assert.equal(
    resolveFreshness({ asOf: minutesAgo(60), isLive: true, now: NOW }),
    FRESHNESS.LIVE
  );
});

test('Freshness: a recently fetched value is cached', () => {
  assert.equal(
    resolveFreshness({ asOf: minutesAgo(1), domain: 'journey', now: NOW }),
    FRESHNESS.CACHED
  );
});

test('Freshness: a value past its threshold is stale', () => {
  // Journey data has a five-minute threshold.
  assert.equal(
    resolveFreshness({ asOf: minutesAgo(30), domain: 'journey', now: NOW }),
    FRESHNESS.STALE
  );
});

test('Freshness: a missing timestamp is UNKNOWN, never treated as fresh', () => {
  // If the age cannot be determined, the app must not imply the value is current. This mirrors the
  // backend rule that an unknown age is not fresh.
  for (const asOf of [null, undefined, '', 'not-a-date']) {
    assert.equal(resolveFreshness({ asOf, now: NOW }), FRESHNESS.UNKNOWN, `asOf=${asOf}`);
  }
});

test('Freshness: a future timestamp is UNKNOWN rather than fresh', () => {
  // Clock skew between client and server. The value is not stale, but it is not trustworthy either.
  const future = new Date(NOW + 10 * 60 * 1000).toISOString();
  assert.equal(resolveFreshness({ asOf: future, now: NOW }), FRESHNESS.UNKNOWN);
});

test('Freshness: thresholds are applied per domain', () => {
  // Seat availability changes in seconds; station data in days. One threshold for everything would
  // either cry stale constantly or hide genuinely old data.
  const twoMinutesAgo = minutesAgo(2);
  assert.equal(resolveFreshness({ asOf: twoMinutesAgo, domain: 'availability', now: NOW }), FRESHNESS.STALE);
  assert.equal(resolveFreshness({ asOf: twoMinutesAgo, domain: 'station', now: NOW }), FRESHNESS.CACHED);
});

test('Freshness: an unknown domain falls back to the default threshold', () => {
  assert.equal(
    resolveFreshness({ asOf: minutesAgo(1), domain: 'no-such-domain', now: NOW }),
    FRESHNESS.CACHED
  );
});

test('Freshness: the boundary is inclusive', () => {
  const threshold = FRESHNESS_THRESHOLDS_MS.journey;
  const exactlyAt = new Date(NOW - threshold).toISOString();
  assert.equal(resolveFreshness({ asOf: exactlyAt, domain: 'journey', now: NOW }), FRESHNESS.CACHED);

  const justOver = new Date(NOW - threshold - 1).toISOString();
  assert.equal(resolveFreshness({ asOf: justOver, domain: 'journey', now: NOW }), FRESHNESS.STALE);
});

test('Timestamp: seconds are distinguished from milliseconds', () => {
  // A value below the bound is far more likely to be seconds than a date in 1970.
  assert.equal(toTimestamp(1700000000), 1700000000000);
  assert.equal(toTimestamp(1700000000000), 1700000000000);
});

test('Timestamp: ISO strings and Dates are parsed', () => {
  assert.equal(toTimestamp('2026-12-09T10:00:00Z'), NOW);
  assert.equal(toTimestamp(new Date(NOW)), NOW);
});

test('Timestamp: invalid input yields null rather than NaN', () => {
  // NaN would propagate silently through age arithmetic and produce a wrong freshness verdict.
  assert.equal(toTimestamp('nonsense'), null);
  assert.equal(toTimestamp(new Date('nonsense')), null);
  assert.equal(toTimestamp(null), null);
});

test('AsOf formatting: a time is produced for a valid timestamp', () => {
  assert.equal(typeof formatAsOf('2026-12-09T10:00:00Z'), 'string');
});

test('AsOf formatting: nothing is produced when there is no timestamp', () => {
  // The badge must not render "Invalid Date".
  assert.equal(formatAsOf(null), null);
  assert.equal(formatAsOf('nonsense'), null);
});
