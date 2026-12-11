/**
 * AlternativeJourneys.
 *
 * Renders ranked alternative journeys from the backend. The presentation and safety rules live in
 * `alternativesViewModel`, which is unit-tested; this component is the rendering layer.
 *
 * Three things it deliberately does:
 *
 *   - **Preserves the backend's rank.** Re-sorting here would let the UI disagree with the
 *     deterministic ranking, and a passenger comparing two screens would see different "best" options.
 *   - **Marks an expired quote as expired.** A fare is a point-in-time observation; acting on an
 *     expired one means acting on a price that no longer exists.
 *   - **Never implies a booking was changed.** The handoff opens the standard flow; the platform does
 *     not modify an existing booking.
 */

import { Empty, ErrorState, Loading, Unavailable } from '../../components/common/DataStates.jsx';
import { buildAlternativeCards, buildHandoffView } from './alternativesViewModel.js';

/** Formats an ISO timestamp as a time. */
function formatTime(value) {
  if (!value) return null;
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return null;
  return new Date(parsed).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

/** One alternative card. */
function AlternativeCard({ card, onSelect }) {
  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-800">
            {/* The rank is shown so the order is explained rather than implied. */}
            <span className="mr-2 text-xs font-normal text-slate-500">#{card.rank}</span>
            {card.trainName} · {card.trainNumber}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {card.origin} → {card.destination}
          </p>
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            card.confirmed
              ? 'bg-emerald-50 text-emerald-800'
              : 'bg-amber-50 text-amber-900'
          }`}
        >
          {card.confirmed ? 'Confirmed' : card.availabilityStatus || 'Unconfirmed'}
        </span>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs sm:grid-cols-4">
        <div>
          <dt className="text-slate-500">Departs</dt>
          <dd className="font-medium text-slate-800">{formatTime(card.departureTime) || '—'}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Arrives</dt>
          <dd className="font-medium text-slate-800">
            {formatTime(card.arrivalTime) || '—'}
            {card.arrivalDeltaLabel && (
              <span className="ml-1 text-slate-500">({card.arrivalDeltaLabel})</span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Duration</dt>
          <dd className="font-medium text-slate-800">{card.durationLabel || '—'}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Fare</dt>
          {/* A fare the backend did not supply reads "Fare unavailable", never ₹0. */}
          <dd className="font-medium text-slate-800">{card.fareLabel}</dd>
        </div>
      </dl>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span>{card.transfersLabel}</span>
        {card.travelClass && <span>· {card.travelClass}</span>}
        {card.remainingLabel && card.bookable && (
          <span className="text-amber-700">· Quote expires in {card.remainingLabel}</span>
        )}
      </div>

      {card.reasons.length > 0 && (
        <ul className="mt-2 list-disc pl-4 text-[11px] text-slate-500">
          {card.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      )}

      <div className="mt-3">
        {card.bookable ? (
          <button
            type="button"
            onClick={() => onSelect?.(card)}
            className="rounded border border-sky-300 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800 hover:bg-sky-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            Continue with this train
          </button>
        ) : (
          // An expired or unknown quote is shown but cannot be acted on.
          <p className="text-[11px] text-amber-800">
            This quote is no longer valid. Search again for current fares and availability.
          </p>
        )}
      </div>
    </li>
  );
}

/** The handoff panel. States plainly that the booking is unchanged. */
function HandoffPanel({ handoff }) {
  const view = buildHandoffView(handoff);

  if (!view.available) {
    return (
      <div className="rounded border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
        {view.reason}
      </div>
    );
  }

  return (
    <div className="rounded border border-sky-200 bg-sky-50 p-3">
      <p className="text-xs text-sky-900">{view.message}</p>
      <a
        href={view.url}
        // External link safety, and the booking flow is a different surface.
        rel="noopener noreferrer"
        className="mt-2 inline-block rounded border border-sky-300 bg-white px-3 py-1 text-xs font-medium text-sky-800 hover:bg-sky-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
      >
        Open booking flow
      </a>
    </div>
  );
}

/**
 * @param {object} props
 * @param {Array} [props.options] ranked options from the API
 * @param {boolean} [props.available] whether the search succeeded
 * @param {string} [props.message] an explanation, when there is one
 * @param {boolean} [props.loading]
 * @param {object} [props.error] an ApiError, when the request failed
 * @param {object} [props.handoff] the handoff for a chosen option
 * @param {Function} [props.onSelect] called when the passenger picks an option
 * @param {Function} [props.onRetry]
 */
export default function AlternativeJourneys({
  options,
  available = true,
  message,
  loading,
  error,
  handoff,
  onSelect,
  onRetry,
}) {
  if (loading) return <Loading message="Finding alternative journeys…" />;

  if (error) {
    return (
      <ErrorState
        title="We could not search for alternatives"
        message={error.message}
        correlationId={error.correlationId}
        onRetry={onRetry}
      />
    );
  }

  // A search that could not be performed is not the same as one that found nothing: one means try
  // again, the other means make other plans.
  if (!available) {
    return <Unavailable title="Alternatives unavailable" message={message} />;
  }

  const cards = buildAlternativeCards(options);

  if (cards.length === 0) {
    return <Empty title="No alternative journeys" message={message || 'We found no other trains for this route and date.'} />;
  }

  return (
    <section aria-label="Alternative journeys">
      {handoff && (
        <div className="mb-3">
          <HandoffPanel handoff={handoff} />
        </div>
      )}
      <ol className="list-none space-y-3 p-0">
        {cards.map((card) => (
          <AlternativeCard key={card.trainNumber} card={card} onSelect={onSelect} />
        ))}
      </ol>
    </section>
  );
}
