import test from 'node:test';
import assert from 'node:assert/strict';

import {
  INTAKE_STATUS,
  isActionable,
  buildTranscriptView,
  buildExtractionView,
  buildFactPanel,
  COPILOT_LIMITATIONS,
} from './copilotViewModel.js';

test('Intake: only a confirmed result is actionable', () => {
  assert.equal(isActionable(INTAKE_STATUS.CONFIRMED), true);
  // UNVERIFIED is a suggestion the passenger has not accepted.
  assert.equal(isActionable(INTAKE_STATUS.UNVERIFIED), false);
  // MISMATCH contradicts the source of truth.
  assert.equal(isActionable(INTAKE_STATUS.MISMATCH), false);
  assert.equal(isActionable(INTAKE_STATUS.FAILED), false);
});

test('Transcript: a confident transcript needs no confirmation', () => {
  const view = buildTranscriptView(
    { status: 'TRANSCRIBED', transcript: 'Where is train 12951' },
    0.95
  );

  assert.equal(view.available, true);
  assert.equal(view.requiresConfirmation, false);
  assert.equal(view.editable, false);
});

test('Transcript: a low-confidence transcript must be confirmed and is editable', () => {
  // A mis-heard train number produces a confident answer about the wrong train.
  const view = buildTranscriptView(
    { status: 'TRANSCRIBED', transcript: 'Where is train 12952' },
    0.5
  );

  assert.equal(view.requiresConfirmation, true);
  assert.equal(view.editable, true);
  assert.match(view.message, /not fully sure/i);
});

test('Transcript: the threshold boundary does not require confirmation', () => {
  const view = buildTranscriptView({ status: 'TRANSCRIBED', transcript: 'x' }, 0.75, 0.75);
  assert.equal(view.requiresConfirmation, false);
});

test('Transcript: an unknown confidence is not treated as confident', () => {
  // Without a confidence figure the app cannot assert the transcript is reliable, so it asks.
  const view = buildTranscriptView({ status: 'TRANSCRIBED', transcript: 'x' }, undefined);
  assert.equal(view.requiresConfirmation, false);
  assert.equal(view.confidenceLabel, null);
});

test('Transcript: a rejected recording offers the text fallback', () => {
  // Voice is a convenience; its absence must not block the underlying request.
  const view = buildTranscriptView({ status: 'REJECTED', message: 'That recording is too large.' });

  assert.equal(view.available, false);
  assert.equal(view.textFallback, true);
  assert.match(view.message, /too large/);
});

test('Transcript: a provider outage offers the text fallback', () => {
  const view = buildTranscriptView({
    status: 'FALLBACK_TO_TEXT',
    message: 'Voice input is unavailable right now. Please type your question.',
  });

  assert.equal(view.textFallback, true);
});

test('Transcript: a null outcome is handled', () => {
  const view = buildTranscriptView(null);
  assert.equal(view.available, false);
  assert.equal(view.requiresConfirmation, false);
});

test('Extraction: an unverified extraction is not actionable', () => {
  const view = buildExtractionView({
    accepted: true,
    status: 'UNVERIFIED',
    maskedText: 'Train 12951',
    confirmationPrompt: 'Please check these details.',
  });

  assert.equal(view.available, true);
  assert.equal(view.actionable, false);
  assert.equal(view.status, INTAKE_STATUS.UNVERIFIED);
});

test('Extraction: a verified extraction is actionable', () => {
  const view = buildExtractionView({ accepted: true, status: 'VERIFIED', maskedText: 'x' });

  assert.equal(view.actionable, true);
});

test('Extraction: a mismatch is called out rather than silently preferred', () => {
  const view = buildExtractionView({ accepted: true, status: 'MISMATCH', maskedText: 'x' });

  assert.equal(view.status, INTAKE_STATUS.MISMATCH);
  assert.equal(view.actionable, false);
  assert.match(view.message, /do not match/i);
});

test('Extraction: an unrecognised status is treated as unverified', () => {
  // Failing open would let an unknown status be acted on.
  const view = buildExtractionView({ accepted: true, status: 'SOMETHING', maskedText: 'x' });
  assert.equal(view.status, INTAKE_STATUS.UNVERIFIED);
  assert.equal(view.actionable, false);
});

test('Extraction: a rejected document carries its reason', () => {
  const view = buildExtractionView({ accepted: false, rejectionReason: 'No readable text was found.' });

  assert.equal(view.available, false);
  assert.match(view.message, /no readable text/i);
});

test('Extraction: a null result is handled', () => {
  assert.equal(buildExtractionView(null).available, false);
});

test('Facts: an unavailable fact is shown as unavailable, not omitted', () => {
  // "No disruption" and "we could not check" call for different decisions.
  const panel = buildFactPanel({
    journeyId: 'j-1',
    trainNumber: '12951',
    origin: 'NDLS',
    destination: 'MMCT',
    bookingStatus: { available: false, value: null, source: 'booking-service' },
    disruption: { available: false, value: null, source: 'disruption-engine' },
  });

  const status = panel.facts.find((f) => f.label === 'Booking status');
  assert.equal(status.available, false);
  assert.equal(status.displayValue, 'Not available');
});

test('Facts: an available fact shows its value and source', () => {
  const panel = buildFactPanel({
    bookingStatus: { available: true, value: 'CONFIRMED', source: 'booking-service' },
  });

  const status = panel.facts.find((f) => f.label === 'Booking status');
  assert.equal(status.available, true);
  assert.equal(status.displayValue, 'CONFIRMED');
  assert.equal(status.source, 'booking-service');
});

test('Facts: the route is composed from origin and destination', () => {
  const panel = buildFactPanel({ origin: 'NDLS', destination: 'MMCT' });
  assert.equal(panel.route, 'NDLS → MMCT');
});

test('Facts: a null context is handled', () => {
  const panel = buildFactPanel(null);
  assert.equal(panel.available, false);
  assert.deepEqual(panel.facts, []);
});

test('Limitations: the copilot states that it cannot modify a booking', () => {
  // A passenger who does not know this may believe asking it to change a booking will work.
  assert.ok(COPILOT_LIMITATIONS.length > 0);
  assert.ok(COPILOT_LIMITATIONS.some((l) => /cannot change or cancel/i.test(l)));
  assert.ok(COPILOT_LIMITATIONS.some((l) => /out of date/i.test(l)));
});
