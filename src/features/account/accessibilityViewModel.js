/**
 * Accessibility view model.
 *
 * The rule this module exists to enforce, mirroring the backend: **UNKNOWN is never displayed as
 * PASS**. A passenger who needs step-free access must not see a green tick because nobody recorded
 * whether the station has a lift. The absence of a finding is not a finding, and the UI is the last
 * place that distinction can be lost.
 *
 * For the same reason an unrecognised outcome maps to UNKNOWN rather than PASS: failing open on a
 * value the UI does not understand is how a bug becomes a passenger stranded at a station.
 */

/** The three outcomes the backend reports. */
export const A11Y_OUTCOME = {
  PASS: 'PASS',
  FAIL: 'FAIL',
  UNKNOWN: 'UNKNOWN',
};

/** Human-readable labels for the needs a passenger can state. */
export const NEED_LABELS = {
  STEP_FREE_REQUIRED: 'Step-free access',
  WHEELCHAIR_SPACE_REQUIRED: 'Wheelchair space',
  ASSISTANCE_REQUIRED: 'Staff assistance',
  LOW_VISION_SUPPORT: 'Low-vision support',
  HEARING_SUPPORT: 'Hearing support',
};

/**
 * Normalizes an outcome string.
 *
 * Anything unrecognised becomes UNKNOWN, never PASS.
 */
export function normalizeOutcome(outcome) {
  const value = String(outcome || '').toUpperCase();
  if (value === A11Y_OUTCOME.PASS) return A11Y_OUTCOME.PASS;
  if (value === A11Y_OUTCOME.FAIL) return A11Y_OUTCOME.FAIL;
  return A11Y_OUTCOME.UNKNOWN;
}

/**
 * The presentation of an outcome.
 *
 * The icon is never the only signal: `label` carries the meaning so the badge works without colour,
 * which matters for exactly the users this feature serves.
 */
export function outcomePresentation(outcome) {
  switch (normalizeOutcome(outcome)) {
    case A11Y_OUTCOME.PASS:
      return { outcome: A11Y_OUTCOME.PASS, label: 'Met', tone: 'positive', symbol: '✓' };
    case A11Y_OUTCOME.FAIL:
      return { outcome: A11Y_OUTCOME.FAIL, label: 'Not met', tone: 'negative', symbol: '✕' };
    default:
      return { outcome: A11Y_OUTCOME.UNKNOWN, label: 'Not confirmed', tone: 'unknown', symbol: '?' };
  }
}

/**
 * Whether a journey may be offered.
 *
 * Only PASS is suitable. UNKNOWN withholds the journey exactly as FAIL does, because an unverified
 * requirement is not a satisfied one.
 */
export function isSuitable(assessment) {
  if (!assessment) return false;
  return normalizeOutcome(assessment.overall) === A11Y_OUTCOME.PASS;
}

/**
 * Builds the per-need results for display.
 *
 * @param {object} assessment the backend assessment
 */
export function buildAssessmentView(assessment) {
  if (!assessment) {
    return {
      suitable: false,
      overall: outcomePresentation(A11Y_OUTCOME.UNKNOWN),
      message: 'We could not check whether this journey meets your needs.',
      results: [],
    };
  }

  const results = Array.isArray(assessment.results)
    ? assessment.results.map((r) => ({
        need: r.need,
        needLabel: NEED_LABELS[r.need] || String(r.need || '').replace(/_/g, ' ').toLowerCase(),
        station: r.station,
        ...outcomePresentation(r.outcome),
      }))
    : [];

  return {
    suitable: isSuitable(assessment),
    overall: outcomePresentation(assessment.overall),
    // Falls back to a message derived from the outcome rather than null: a view that renders nothing
    // when the assessment is unknown leaves the passenger unable to tell why a journey was withheld.
    message: assessment.message || defaultMessage(assessment.overall),
    results,
  };
}

/** A message derived from the outcome, used when the backend supplies none. */
function defaultMessage(outcome) {
  switch (normalizeOutcome(outcome)) {
    case A11Y_OUTCOME.PASS:
      return 'This journey meets your stated accessibility needs.';
    case A11Y_OUTCOME.FAIL:
      return 'This journey does not meet your stated accessibility needs.';
    default:
      return 'We could not check whether this journey meets your needs, so we are not recommending it.';
  }
}

/**
 * Builds the profile editor's field state.
 *
 * Each need is tri-state. `null` means the passenger has not stated it, which is deliberately
 * different from `false`: presenting an unstated need as "not required" would silently drop
 * assistance the passenger needs.
 */
export function buildProfileFields(profile) {
  const p = profile || {};
  return [
    field('STEP_FREE_REQUIRED', p.stepFreeRequired),
    field('WHEELCHAIR_SPACE_REQUIRED', p.wheelchairSpaceRequired),
    field('ASSISTANCE_REQUIRED', p.assistanceRequired),
    field('LOW_VISION_SUPPORT', p.lowVisionSupport),
    field('HEARING_SUPPORT', p.hearingSupport),
  ];
}

function field(name, value) {
  return {
    name,
    label: NEED_LABELS[name],
    // Tri-state: true, false, or null for "not stated".
    value: value === true ? true : value === false ? false : null,
    stated: value === true || value === false,
  };
}

/**
 * Whether the profile is being applied.
 *
 * An unconsented profile influences nothing, so the UI must say so rather than showing needs that
 * are silently ignored.
 */
export function isProfileApplied(profile) {
  return Boolean(profile && profile.consentGranted);
}

/** A summary of which needs are active, for display. */
export function activeNeeds(profile) {
  if (!isProfileApplied(profile)) return [];
  return buildProfileFields(profile)
    .filter((f) => f.value === true)
    .map((f) => f.label);
}

export default {
  A11Y_OUTCOME,
  NEED_LABELS,
  normalizeOutcome,
  outcomePresentation,
  isSuitable,
  buildAssessmentView,
  buildProfileFields,
  isProfileApplied,
  activeNeeds,
};
