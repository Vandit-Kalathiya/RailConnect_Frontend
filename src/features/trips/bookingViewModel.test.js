import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBooking, displayFare, displaySeat } from './bookingViewModel.js';

test('booking and PNR DTO fields remain visible in the shared trip view', () => {
  const booking = normalizeBooking({ pnr: '1234567890', bookingStatus: 'CONFIRMED', trainNumber: '12001', trainName: 'Test Express', originStationCode: 'ADI', destinationStationCode: 'MMCT', travelDate: '2026-09-21', totalFare: 0, passengers: [{ fullName: 'Test Passenger', allocatedSeat: 'C1-12' }] });
  assert.equal(booking.status, 'CONFIRMED');
  assert.equal(booking.train.trainName, 'Test Express');
  assert.equal(booking.train.fromStation.code, 'ADI');
  assert.equal(booking.journeyDate, '2026-09-21');
  assert.equal(booking.fareBreakdown.totalFare, 0);
  assert.equal(booking.passengers[0].name, 'Test Passenger');
  assert.equal(displaySeat(booking.passengers[0]), 'C1-12');
});

test('missing booking data does not become a fabricated fare or seat', () => {
  const booking = normalizeBooking(null);
  assert.equal(booking.status, 'UNKNOWN');
  assert.equal(displayFare(booking.fareBreakdown.totalFare), 'Not available');
  assert.equal(displayFare('invalid'), 'Not available');
  assert.equal(displaySeat({}), 'Not allocated');
  assert.equal(displaySeat({ allocatedSeat: { coach: 'B1', berthNumber: 10, berthType: 'LOWER' } }), 'B1 · 10 · LOWER');
});

test('existing nested booking data and a zero fare are preserved', () => {
  const booking = normalizeBooking({ train: { trainName: 'Local train', departureTime: '08:00' }, fareBreakdown: { totalFare: 0, baseFare: 0 }, passengers: [] });
  assert.equal(booking.train.departureTime, '08:00');
  assert.equal(booking.fareBreakdown.totalFare, 0);
  assert.match(displayFare(0), /0/);
});
