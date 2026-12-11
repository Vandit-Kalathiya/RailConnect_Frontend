import test from 'node:test';
import assert from 'node:assert/strict';

import {
  METRIC_FRESHNESS,
  formatMetricValue,
  freshnessPresentation,
  formatMetricAge,
  buildMetricCards,
  buildNarrativeView,
  describeWindow,
} from './dashboardViewModel.js';

test('Value: units are formatted, not shown bare', () => {
  // A number with no unit is not actionable.
  assert.match(formatMetricValue(18250000, 'CURRENCY_INR'), /₹/);
  assert.equal(formatMetricValue(14520, 'COUNT'), '14,520');
  assert.equal(formatMetricValue(23.5, 'MINUTES'), '23.5 min');
});

test('Value: a rate and a percentage are both rendered as percent', () => {
  // The backend may store 0.87 or 87; both mean the same thing to an operator.
  assert.equal(formatMetricValue(0.87, 'PERCENTAGE'), '87%');
  assert.equal(formatMetricValue(87, 'PERCENTAGE'), '87.0%');
});

test('Value: a missing or invalid value is a dash, not zero', () => {
  // Showing 0 for absent data would look like a real reading of zero.
  assert.equal(formatMetricValue(null, 'COUNT'), '—');
  assert.equal(formatMetricValue(undefined, 'COUNT'), '—');
  assert.equal(formatMetricValue('nonsense', 'COUNT'), '—');
});

test('Freshness: each state has a distinct word', () => {
  assert.equal(freshnessPresentation(METRIC_FRESHNESS.FRESH).label, 'Current');
  assert.equal(freshnessPresentation(METRIC_FRESHNESS.STALE).label, 'Stale');
  assert.equal(freshnessPresentation(METRIC_FRESHNESS.UNCATALOGUED).label, 'Undefined metric');
});

test('Freshness: an unrecognised state becomes UNKNOWN, not FRESH', () => {
  // Failing open would present a metric of unknown age as current.
  assert.equal(freshnessPresentation('SOMETHING').freshness, METRIC_FRESHNESS.UNKNOWN);
  assert.equal(freshnessPresentation(null).freshness, METRIC_FRESHNESS.UNKNOWN);
});

test('Age: durations are readable', () => {
  assert.equal(formatMetricAge(30), 'just now');
  assert.equal(formatMetricAge(300), '5 min ago');
  assert.equal(formatMetricAge(7200), '2h ago');
  assert.equal(formatMetricAge(172800), '2d ago');
  assert.equal(formatMetricAge(null), null);
});

test('Cards: a stale metric keeps its card but is marked not current', () => {
  // Hiding it would leave the operator wondering why a KPI vanished; showing it unmarked would
  // invite action on an old reading.
  const cards = buildMetricCards({
    total_bookings: {
      metricId: 'total_bookings',
      label: 'Total Bookings',
      value: 14520,
      unit: 'COUNT',
      freshness: METRIC_FRESHNESS.STALE,
      ageSeconds: 7200,
      owner: 'operations',
    },
  });

  assert.equal(cards.length, 1);
  assert.equal(cards[0].isCurrent, false);
  assert.equal(cards[0].label, 'Stale');
  assert.equal(cards[0].ageLabel, '2h ago');
});

test('Cards: a fresh metric is current', () => {
  const cards = buildMetricCards({
    m: { metricId: 'm', label: 'M', value: 1, freshness: METRIC_FRESHNESS.FRESH },
  });

  assert.equal(cards[0].isCurrent, true);
});

test('Cards: a malformed payload yields no cards', () => {
  assert.deepEqual(buildMetricCards(null), []);
  assert.deepEqual(buildMetricCards('nope'), []);
});

test('Narrative: a validated narrative is shown as plain text', () => {
  const view = buildNarrativeView('Operations were normal.', { valid: true });

  assert.equal(view.withheld, false);
  assert.equal(view.text, 'Operations were normal.');
  assert.equal(typeof view.text, 'string');
});

test('Narrative: one citing unsupplied figures is withheld entirely', () => {
  // An operator cannot tell which parts of a fluent paragraph are grounded, so a partially-trusted
  // narrative is not shown at all.
  const view = buildNarrativeView('Bookings reached 99,999.', {
    valid: false,
    unsubstantiated: ['99,999'],
    message: 'The narrative states figures that were not supplied: 99,999',
  });

  assert.equal(view.withheld, true);
  assert.equal(view.text, null, 'the narrative must not be rendered');
  assert.deepEqual(view.unsubstantiated, ['99,999']);
  assert.match(view.reason, /99,999/);
});

test('Narrative: an absent narrative is reported as unavailable', () => {
  const view = buildNarrativeView(null, null);

  assert.equal(view.isAvailable, false);
  assert.equal(view.withheld, false);
});

test('Window: a clamped window explains itself', () => {
  // An operator asking for a year should not assume data is missing.
  const view = describeWindow({
    from: '2026-09-01T00:00:00Z',
    to: '2026-12-01T00:00:00Z',
    clamped: true,
  });

  assert.equal(view.clamped, true);
  assert.match(view.note, /90 days/);
});

test('Window: an unclamped window carries no note', () => {
  const view = describeWindow({ from: '2026-12-01T00:00:00Z', to: '2026-12-09T00:00:00Z', clamped: false });

  assert.equal(view.clamped, false);
  assert.equal(view.note, null);
});

test('Window: a null bounds object is handled', () => {
  assert.equal(describeWindow(null), null);
});
