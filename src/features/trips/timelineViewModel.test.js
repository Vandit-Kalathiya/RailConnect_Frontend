import test from 'node:test';
import assert from 'node:assert/strict';

import {
  TIME_KIND,
  timeKindLabel,
  isProvisional,
  buildTimelineView,
  buildDisruptionBanner,
  shouldKeepPolling,
  humanize,
} from './timelineViewModel.js';

const T1 = '2026-12-20T10:00:00Z';
const T2 = '2026-12-20T11:00:00Z';
const T3 = '2026-12-20T12:00:00Z';

test('Timeline: an estimated time is marked provisional, an actual one is not', () => {
  // A predicted arrival presented as observed fact is how a passenger misses a train.
  assert.equal(isProvisional(TIME_KIND.ESTIMATED), true);
  assert.equal(isProvisional(TIME_KIND.SCHEDULED), true);
  assert.equal(isProvisional(TIME_KIND.ACTUAL), false);
});

test('Timeline: time kinds are labelled in words', () => {
  assert.equal(timeKindLabel(TIME_KIND.ACTUAL), 'Actual');
  assert.equal(timeKindLabel(TIME_KIND.ESTIMATED), 'Estimated');
  assert.equal(timeKindLabel(TIME_KIND.SCHEDULED), 'Scheduled');
});

test('Timeline: an unrecognised time kind is surfaced, not treated as actual', () => {
  // Silently treating an unknown kind as actual would present an unknown-certainty time as fact.
  assert.equal(timeKindLabel('SOMETHING_NEW'), 'Unknown');
  assert.equal(isProvisional('SOMETHING_NEW'), true);
});

test('Timeline: items are ordered chronologically', () => {
  const items = buildTimelineView([
    { milestone: 'ARRIVED', occurredAt: T3, timeKind: TIME_KIND.ACTUAL },
    { milestone: 'DEPARTED', occurredAt: T2, timeKind: TIME_KIND.ACTUAL },
    { milestone: 'BOOKING_CONFIRMED', occurredAt: T1, timeKind: TIME_KIND.ACTUAL },
  ]);

  assert.deepEqual(
    items.map((i) => i.milestone),
    ['BOOKING_CONFIRMED', 'DEPARTED', 'ARRIVED']
  );
});

test('Timeline: milestones at the same instant keep a stable order', () => {
  // Without the tie-break the order could differ between renders, which looks like the timeline
  // rearranging itself.
  const same = [
    { milestone: 'ARRIVED', occurredAt: T2, timeKind: TIME_KIND.ACTUAL },
    { milestone: 'DEPARTED', occurredAt: T2, timeKind: TIME_KIND.ACTUAL },
  ];
  const first = buildTimelineView(same).map((i) => i.milestone);
  const second = buildTimelineView(same.reverse()).map((i) => i.milestone);

  assert.deepEqual(first, second);
  assert.deepEqual(first, ['DEPARTED', 'ARRIVED']);
});

test('Timeline: malformed items are skipped rather than rendered as blanks', () => {
  const items = buildTimelineView([null, { occurredAt: T1 }, { milestone: 'DEPARTED', occurredAt: T1 }]);
  assert.equal(items.length, 1);
});

test('Timeline: a non-array payload yields an empty list', () => {
  assert.deepEqual(buildTimelineView(null), []);
  assert.deepEqual(buildTimelineView(undefined), []);
  assert.deepEqual(buildTimelineView('nope'), []);
});

test('Timeline: provenance travels with each item', () => {
  const items = buildTimelineView([
    {
      milestone: 'DELAY_REPORTED',
      occurredAt: T1,
      timeKind: TIME_KIND.ESTIMATED,
      source: 'simulation-service',
      stationCode: 'NDLS',
      platform: '3',
    },
  ]);

  assert.equal(items[0].source, 'simulation-service');
  assert.equal(items[0].stationCode, 'NDLS');
  assert.equal(items[0].platform, '3');
  assert.equal(items[0].provisional, true);
});

test('Disruption: no disruption yields null, so nothing is claimed', () => {
  // Rendering an empty banner would imply "no disruption", which the data does not support.
  assert.equal(buildDisruptionBanner(null), null);
  assert.equal(buildDisruptionBanner({ available: false }), null);
  assert.equal(buildDisruptionBanner({ available: true, value: null }), null);
});

test('Disruption: a reported disruption carries its observation time', () => {
  // "Delayed 40 minutes" without a timestamp is unactionable.
  const banner = buildDisruptionBanner({
    available: true,
    value: { type: 'DELAY', severity: 'STANDARD', description: 'Signal failure', observedAt: T1 },
  });

  assert.equal(banner.type, 'DELAY');
  assert.equal(banner.isTimed, true);
  assert.equal(banner.asOf, T1);
});

test('Disruption: a disruption with no time is flagged as untimed', () => {
  const banner = buildDisruptionBanner({
    available: true,
    value: { type: 'DELAY', severity: 'STANDARD', description: 'Signal failure' },
  });

  assert.equal(banner.isTimed, false);
  assert.equal(banner.ageMs, null);
});

test('Disruption: a time-sensitive disruption is marked urgent', () => {
  const banner = buildDisruptionBanner({
    available: true,
    value: { type: 'CANCELLATION', severity: 'TIME_SENSITIVE', observedAt: T1 },
  });

  assert.equal(banner.urgent, true);
});

test('Disruption: age is computed against the supplied now', () => {
  const now = Date.parse(T1) + 60_000;
  const banner = buildDisruptionBanner(
    { available: true, value: { type: 'DELAY', observedAt: T1 } },
    now
  );

  assert.equal(banner.ageMs, 60_000);
});

test('Polling: a journey in progress keeps polling', () => {
  assert.equal(shouldKeepPolling([{ milestone: 'DEPARTED' }]), true);
  assert.equal(shouldKeepPolling([]), true);
});

test('Polling: a completed journey stops polling', () => {
  // Polling a finished journey wastes battery and backend capacity for data that will not change.
  assert.equal(shouldKeepPolling([{ milestone: 'DEPARTED' }, { milestone: 'JOURNEY_COMPLETED' }]), false);
  assert.equal(shouldKeepPolling([{ milestone: 'CANCELLED' }]), false);
});

test('Humanize: screaming snake becomes readable text', () => {
  assert.equal(humanize('BOOKING_CONFIRMED'), 'Booking Confirmed');
  assert.equal(humanize('DEPARTED'), 'Departed');
  assert.equal(humanize(null), '');
});
