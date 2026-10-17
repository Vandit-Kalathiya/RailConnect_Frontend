import test from 'node:test';
import assert from 'node:assert/strict';
import { localDate, validateJourney, ensureFutureDate } from './journey.js';
const route = { fromStation: { code: 'ADI' }, toStation: { code: 'MMCT' }, journeyDate: '2026-09-20' };
test('local dates preserve the calendar day and roll over months', () => {
  assert.equal(localDate(0, new Date(2026, 8, 20, 0, 15)), '2026-09-20');
  assert.equal(localDate(1, new Date(2026, 11, 31, 23, 30)), '2027-01-01');
});
test('a journey requires two different stations', () => {
  assert.match(validateJourney({ ...route, fromStation: null }, '2026-09-20'), /both/);
  assert.match(validateJourney({ ...route, toStation: route.fromStation }, '2026-09-20'), /different/);
});
test('travel date must be valid and cannot be in the past', () => {
  assert.match(validateJourney({ ...route, journeyDate: '' }, '2026-09-20'), /date/);
  assert.match(validateJourney({ ...route, journeyDate: '2027-02-31' }, '2026-09-20'), /date/);
  assert.match(validateJourney({ ...route, journeyDate: '2026-09-19' }, '2026-09-20'), /date/);
  assert.equal(validateJourney(route, '2026-09-20'), '');
  assert.equal(validateJourney({ ...route, journeyDate: '2026-09-21' }, '2026-09-20'), '');
});
test('ensureFutureDate clamps past dates and invalid dates to today', () => {
  assert.equal(ensureFutureDate('2026-09-19', '2026-09-20'), '2026-09-20');
  assert.equal(ensureFutureDate('2026-09-20', '2026-09-20'), '2026-09-20');
  assert.equal(ensureFutureDate('2026-09-25', '2026-09-20'), '2026-09-25');
  assert.equal(ensureFutureDate('', '2026-09-20'), '2026-09-20');
  assert.equal(ensureFutureDate(null, '2026-09-20'), '2026-09-20');
  assert.equal(ensureFutureDate('invalid-date', '2026-09-20'), '2026-09-20');
});
