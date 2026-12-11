/**
 * Copilot view model.
 *
 * The copilot surfaces answers grounded in backend facts, each with its own provenance. Three rules
 * govern how that is presented:
 *
 *   1. **A fact with no source is shown as unavailable, never as an answer.** The backend reports
 *      facts as unavailable rather than inventing them, and the UI must not paper over that with a
 *      plausible-looking default.
 *   2. **A low-confidence transcript is confirmed, not acted on.** A mis-heard train number produces
 *      a confident answer about the wrong train, so the transcript is shown for editing first.
 *   3. **An UNVERIFIED extraction is labelled as such.** Extracted document fields are a suggestion
 *      the passenger has not accepted.
 */

/** How a transcript or extraction stands. */
export const INTAKE_STATUS = {
  /** Ready to use. */
  CONFIRMED: 'CONFIRMED',
  /** Produced but awaiting the passenger's confirmation. */
  UNVERIFIED: 'UNVERIFIED',
  /** Extracted but contradicting the authoritative booking. */
  MISMATCH: 'MISMATCH',
  /** Nothing usable was produced. */
  FAILED: 'FAILED',
};

/**
 * Whether an intake result may be acted on.
 *
 * Only CONFIRMED is actionable. UNVERIFIED is a suggestion; MISMATCH contradicts the source of
 * truth and needs the passenger to resolve it.
 */
export function isActionable(status) {
  return status === INTAKE_STATUS.CONFIRMED;
}

/**
 * Builds the voice transcript panel state.
 *
 * @param {object} outcome the transcription outcome
 * @param {number} [confidence] the provider's confidence, when reported
 * @param {number} [threshold] the confirmation threshold
 */
export function buildTranscriptView(outcome, confidence, threshold = 0.75) {
  if (!outcome) {
    return { available: false, message: 'No recording to show.', requiresConfirmation: false };
  }

  if (outcome.status === 'REJECTED' || outcome.status === 'FALLBACK_TO_TEXT') {
    return {
      available: false,
      // The backend offers a text fallback rather than an error, because voice is a convenience.
      message: outcome.message || 'Voice input is unavailable. Please type your question.',
      requiresConfirmation: false,
      textFallback: true,
    };
  }

  const transcript = outcome.transcript || '';
  // A confidence below the threshold is confirmed before use: the cost of asking is far lower than
  // the cost of answering about the wrong train.
  const requiresConfirmation = typeof confidence === 'number' && confidence < threshold;

  return {
    available: true,
    transcript,
    // Editable whenever confirmation is needed, so the passenger can correct a mis-hearing.
    editable: requiresConfirmation,
    requiresConfirmation,
    confidenceLabel:
      typeof confidence === 'number' ? `${Math.round(confidence * 100)}% confidence` : null,
    message: requiresConfirmation
      ? 'We are not fully sure we heard that correctly. Please check it before we continue.'
      : null,
  };
}

/**
 * Builds the extracted-document preview state.
 *
 * An extraction is a suggestion, not a fact: it is marked unverified until the passenger confirms it
 * and it matches the booking. A MISMATCH is called out explicitly, because silently preferring
 * either value would be wrong.
 */
export function buildExtractionView(result) {
  if (!result || result.accepted === false) {
    return {
      available: false,
      message: result?.rejectionReason || 'That document could not be read.',
      actionable: false,
    };
  }

  const status = mapExtractionStatus(result.status);
  return {
    available: true,
    status,
    actionable: isActionable(status),
    // The masked text, never the raw document: a ticket carries a PNR and a name.
    preview: result.maskedText || null,
    fields: Array.isArray(result.fields) ? result.fields : [],
    message:
      status === INTAKE_STATUS.MISMATCH
        ? 'These details do not match your booking. Please check them.'
        : status === INTAKE_STATUS.UNVERIFIED
        ? result.confirmationPrompt || 'Please check these details before we use them.'
        : null,
  };
}

function mapExtractionStatus(status) {
  switch (String(status || '').toUpperCase()) {
    case 'VERIFIED':
      return INTAKE_STATUS.CONFIRMED;
    case 'MISMATCH':
      return INTAKE_STATUS.MISMATCH;
    case 'UNVERIFIED':
      return INTAKE_STATUS.UNVERIFIED;
    default:
      return INTAKE_STATUS.UNVERIFIED;
  }
}

/**
 * Builds the journey context panel.
 *
 * A fact the backend reported as unavailable is shown as unavailable. Rendering nothing, or a dash
 * that looks like a value, would leave the passenger unable to tell "no disruption" from "we could
 * not check" — and those call for different decisions.
 */
export function buildFactPanel(journeyContext) {
  if (!journeyContext) {
    return { available: false, facts: [] };
  }

  const facts = [
    fact('Booking status', journeyContext.bookingStatus),
    fact('Disruption', journeyContext.disruption, (v) => v?.description || v?.type),
  ];

  return {
    available: true,
    journeyId: journeyContext.journeyId || null,
    trainNumber: journeyContext.trainNumber || null,
    trainName: journeyContext.trainName || null,
    route: [journeyContext.origin, journeyContext.destination].filter(Boolean).join(' → '),
    travelDate: journeyContext.travelDate || null,
    travelClass: journeyContext.travelClass || null,
    asOf: journeyContext.asOf || null,
    facts,
  };
}

function fact(label, factValue, render) {
  const available = Boolean(factValue && factValue.available !== false && factValue.value !== null);
  return {
    label,
    available,
    value: available ? (render ? render(factValue.value) : factValue.value) : null,
    // Shown to the passenger: "unavailable" is information, not an error.
    displayValue: available
      ? String(render ? render(factValue.value) : factValue.value)
      : 'Not available',
    source: factValue?.source || null,
    sourceAsOf: factValue?.sourceAsOf || null,
  };
}

/**
 * The limitations to state alongside copilot answers.
 *
 * Declared rather than omitted: a passenger who does not know the copilot cannot modify a booking
 * may believe asking it to do so will work.
 */
export const COPILOT_LIMITATIONS = [
  'This assistant cannot change or cancel a booking. Use the booking flow for that.',
  'Answers are based on the data shown, which may become out of date.',
  'It will say when it does not have the information rather than guess.',
];

export default {
  INTAKE_STATUS,
  isActionable,
  buildTranscriptView,
  buildExtractionView,
  buildFactPanel,
  COPILOT_LIMITATIONS,
};
