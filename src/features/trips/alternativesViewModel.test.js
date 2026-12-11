import test from 'node:test';
import assert from 'node:assert/strict';

import {
  QUOTE_STATE,
  EXPIRING_THRESHOLD_MS,
  resolveQuoteState,
  formatRemaining,
  formatArrivalDelta,
  formatFare,
  formatDuration,
  buildAlternativeCards,
  buildHandoffView,
} from './alternativesViewModel.js';

const NOW = Date.parse('2026-12-20T10:00:00Z');
const inMinutes = (n) => new Date(NOW + n * 60 * 1000).toISOString();

test('Quote: a quote within its expiry is valid', () => {
  assert.equal(resolveQuoteState(inMinutes(10), NOW), QUOTE_STATE.VALID);
});

test('Quote: a quote expiring soon is flagged', () => {
  assert.equal(resolveQuoteState(inMinutes(1), NOW), QUOTE_STATE.EXPIRING);
});

test('Quote: an expired quote is expired', () => {
  // A fare is a point-in-time observation; acting on an expired one means acting on a price that
  // no longer exists.
  assert.equal(resolveQuoteState(inMinutes(-1), NOW), QUOTE_STATE.EXPIRED);
});

test('Quote: a missing expiry is UNKNOWN, never treated as valid', () => {
  // A quote whose validity cannot be established must not be presented as safely bookable.
  assert.equal(resolveQuoteState(null, NOW), QUOTE_STATE.UNKNOWN);
  assert.equal(resolveQuoteState(undefined, NOW), QUOTE_STATE.UNKNOWN);
  assert.equal(resolveQuoteState('not-a-date', NOW), QUOTE_STATE.UNKNOWN);
});

test('Quote: the expiring boundary is inclusive', () => {
  const atBoundary = new Date(NOW + EXPIRING_THRESHOLD_MS).toISOString();
  assert.equal(resolveQuoteState(atBoundary, NOW), QUOTE_STATE.EXPIRING);
});

test('Quote: remaining time is formatted', () => {
  assert.equal(formatRemaining(inMinutes(8), NOW), '8m 0s');
  assert.equal(formatRemaining(inMinutes(0.5), NOW), '30s');
  assert.equal(formatRemaining(inMinutes(-1), NOW), null);
  assert.equal(formatRemaining(null, NOW), null);
});

test('Arrival delta: later, earlier and same are worded differently', () => {
  // A bare "+20" is easy to misread in the wrong direction.
  assert.equal(formatArrivalDelta(20), '20 min later');
  assert.equal(formatArrivalDelta(-20), '20 min earlier');
  assert.equal(formatArrivalDelta(0), 'Same arrival time');
  assert.equal(formatArrivalDelta(null), null);
});

test('Fare: an unavailable fare is stated, not shown as zero', () => {
  // The backend leaves fare null rather than inventing one; the UI must not turn that into ₹0.
  assert.equal(formatFare(null), 'Fare unavailable');
  assert.equal(formatFare(undefined), 'Fare unavailable');
  assert.equal(formatFare('nonsense'), 'Fare unavailable');
  assert.match(formatFare(1500), /1,500/);
});

test('Duration: ISO-8601 durations are formatted', () => {
  assert.equal(formatDuration('PT5H20M'), '5h 20m');
  assert.equal(formatDuration('PT5H'), '5h');
  assert.equal(formatDuration('PT45M'), '45m');
  assert.equal(formatDuration(null), null);
});

test('Cards: the backend order is preserved', () => {
  // Re-sorting here would let the UI disagree with the deterministic ranking.
  const cards = buildAlternativeCards(
    [
      { trainNumber: 'FAST', expiresAt: inMinutes(10) },
      { trainNumber: 'SLOW', expiresAt: inMinutes(10) },
    ],
    NOW
  );

  assert.deepEqual(cards.map((c) => c.trainNumber), ['FAST', 'SLOW']);
  assert.equal(cards[0].rank, 1);
  assert.equal(cards[1].rank, 2);
});

test('Cards: an expired quote is not bookable but is still shown', () => {
  const cards = buildAlternativeCards([{ trainNumber: 'X', expiresAt: inMinutes(-5) }], NOW);

  // Shown so the passenger can see what was offered, but not actionable.
  assert.equal(cards[0].bookable, false);
  assert.equal(cards[0].quoteState, QUOTE_STATE.EXPIRED);
});

test('Cards: a quote with no expiry is not bookable', () => {
  const cards = buildAlternativeCards([{ trainNumber: 'X' }], NOW);

  assert.equal(cards[0].bookable, false);
  assert.equal(cards[0].quoteState, QUOTE_STATE.UNKNOWN);
});

test('Cards: direct and change labels are worded correctly', () => {
  const cards = buildAlternativeCards(
    [
      { trainNumber: 'A', transfers: 0, expiresAt: inMinutes(10) },
      { trainNumber: 'B', transfers: 1, expiresAt: inMinutes(10) },
      { trainNumber: 'C', transfers: 2, expiresAt: inMinutes(10) },
    ],
    NOW
  );

  assert.equal(cards[0].transfersLabel, 'Direct');
  assert.equal(cards[1].transfersLabel, '1 change');
  assert.equal(cards[2].transfersLabel, '2 changes');
});

test('Cards: confirmed is derived from status or seat count', () => {
  const cards = buildAlternativeCards(
    [
      { trainNumber: 'A', availabilityStatus: 'AVAILABLE', expiresAt: inMinutes(10) },
      { trainNumber: 'B', confirmedSeats: 5, expiresAt: inMinutes(10) },
      { trainNumber: 'C', availabilityStatus: 'WAITLIST', expiresAt: inMinutes(10) },
    ],
    NOW
  );

  assert.equal(cards[0].confirmed, true);
  assert.equal(cards[1].confirmed, true);
  assert.equal(cards[2].confirmed, false);
});

test('Cards: ranking reasons travel with the card', () => {
  const cards = buildAlternativeCards(
    [{ trainNumber: 'A', expiresAt: inMinutes(10), rankReasons: ['journey time 200 min'] }],
    NOW
  );

  assert.deepEqual(cards[0].reasons, ['journey time 200 min']);
});

test('Cards: a non-array payload yields an empty list', () => {
  assert.deepEqual(buildAlternativeCards(null, NOW), []);
});

test('Handoff: it is never reported that the booking was modified', () => {
  // A passenger who believes their booking was changed when it was not will miss their train.
  const view = buildHandoffView({ available: true, url: 'https://x/y', mode: 'OFFICIAL_HANDOFF' });

  assert.equal(view.bookingModified, false);
  assert.equal(view.available, true);
  assert.match(view.message, /unchanged/i);
});

test('Handoff: an unavailable handoff carries its reason', () => {
  const view = buildHandoffView({ available: false, rejectionReason: 'A travel date is required.' });

  assert.equal(view.available, false);
  assert.equal(view.url, null);
  assert.equal(view.bookingModified, false);
});

test('Handoff: a null handoff is handled', () => {
  const view = buildHandoffView(null);
  assert.equal(view.available, false);
  assert.equal(view.bookingModified, false);
});
