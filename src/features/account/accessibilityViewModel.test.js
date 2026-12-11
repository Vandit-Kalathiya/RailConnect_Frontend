import test from 'node:test';
import assert from 'node:assert/strict';

import {
  A11Y_OUTCOME,
  normalizeOutcome,
  outcomePresentation,
  isSuitable,
  buildAssessmentView,
  buildProfileFields,
  isProfileApplied,
  activeNeeds,
} from './accessibilityViewModel.js';

test('Outcome: UNKNOWN is never normalized to PASS', () => {
  // The rule the whole feature rests on: a passenger must not see a green tick because nobody
  // recorded whether the station has a lift.
  assert.equal(normalizeOutcome('UNKNOWN'), A11Y_OUTCOME.UNKNOWN);
  assert.equal(normalizeOutcome('unknown'), A11Y_OUTCOME.UNKNOWN);
});

test('Outcome: an unrecognised value becomes UNKNOWN, not PASS', () => {
  // Failing open on a value the UI does not understand is how a bug strands a passenger.
  for (const value of ['SOMETHING_NEW', '', null, undefined, 'MAYBE']) {
    assert.equal(normalizeOutcome(value), A11Y_OUTCOME.UNKNOWN, `value=${value}`);
  }
});

test('Outcome: PASS and FAIL are recognized in any case', () => {
  assert.equal(normalizeOutcome('PASS'), A11Y_OUTCOME.PASS);
  assert.equal(normalizeOutcome('pass'), A11Y_OUTCOME.PASS);
  assert.equal(normalizeOutcome('FAIL'), A11Y_OUTCOME.FAIL);
});

test('Presentation: each outcome has a word, not only a colour', () => {
  // The icon is never the only signal: this feature serves users who may not perceive colour.
  assert.equal(outcomePresentation('PASS').label, 'Met');
  assert.equal(outcomePresentation('FAIL').label, 'Not met');
  assert.equal(outcomePresentation('UNKNOWN').label, 'Not confirmed');
});

test('Suitability: only PASS is suitable', () => {
  assert.equal(isSuitable({ overall: 'PASS' }), true);
  assert.equal(isSuitable({ overall: 'FAIL' }), false);
  // UNKNOWN withholds the journey exactly as FAIL does: an unverified requirement is not satisfied.
  assert.equal(isSuitable({ overall: 'UNKNOWN' }), false);
});

test('Suitability: a null assessment is not suitable', () => {
  assert.equal(isSuitable(null), false);
});

test('Assessment: an unknown overall yields a message that does not promise success', () => {
  const view = buildAssessmentView({ overall: 'UNKNOWN', results: [] });

  assert.equal(view.suitable, false);
  assert.equal(view.overall.outcome, A11Y_OUTCOME.UNKNOWN);
  assert.match(view.message, /could not check/i);
});

test('Assessment: per-need results are labelled', () => {
  const view = buildAssessmentView({
    overall: 'FAIL',
    message: 'This journey does not meet your stated accessibility needs.',
    results: [
      { need: 'STEP_FREE_REQUIRED', station: 'NDLS', outcome: 'FAIL' },
      { need: 'WHEELCHAIR_SPACE_REQUIRED', station: 'NDLS', outcome: 'UNKNOWN' },
    ],
  });

  assert.equal(view.results.length, 2);
  assert.equal(view.results[0].needLabel, 'Step-free access');
  assert.equal(view.results[0].label, 'Not met');
  assert.equal(view.results[1].label, 'Not confirmed');
});

test('Assessment: a null assessment does not claim suitability', () => {
  const view = buildAssessmentView(null);

  assert.equal(view.suitable, false);
  assert.deepEqual(view.results, []);
});

test('Assessment: malformed results do not throw', () => {
  const view = buildAssessmentView({ overall: 'PASS', results: 'not-an-array' });
  assert.deepEqual(view.results, []);
});

test('Profile: an unstated need is null, not false', () => {
  // Presenting an unstated need as "not required" would silently drop assistance the passenger needs.
  const fields = buildProfileFields({ stepFreeRequired: null });

  const stepFree = fields.find((f) => f.name === 'STEP_FREE_REQUIRED');
  assert.equal(stepFree.value, null);
  assert.equal(stepFree.stated, false);
});

test('Profile: an explicit false is stated', () => {
  const fields = buildProfileFields({ stepFreeRequired: false });
  const stepFree = fields.find((f) => f.name === 'STEP_FREE_REQUIRED');

  assert.equal(stepFree.value, false);
  assert.equal(stepFree.stated, true);
});

test('Profile: all five needs are exposed with labels', () => {
  const fields = buildProfileFields({});

  assert.equal(fields.length, 5);
  fields.forEach((f) => assert.ok(f.label, `${f.name} has no label`));
});

test('Profile: an empty profile does not throw', () => {
  assert.equal(buildProfileFields(null).length, 5);
});

test('Profile: an unconsented profile is not applied', () => {
  // Showing needs that are silently ignored would mislead the passenger.
  assert.equal(isProfileApplied({ consentGranted: false, stepFreeRequired: true }), false);
  assert.equal(isProfileApplied(null), false);
  assert.equal(isProfileApplied({ consentGranted: true }), true);
});

test('Profile: active needs are only reported with consent', () => {
  const unconsented = activeNeeds({ consentGranted: false, stepFreeRequired: true });
  assert.deepEqual(unconsented, []);

  const consented = activeNeeds({
    consentGranted: true,
    stepFreeRequired: true,
    wheelchairSpaceRequired: true,
    lowVisionSupport: true,
  });
  assert.deepEqual(consented, ['Step-free access', 'Wheelchair space', 'Low-vision support']);
});
