/**
 * AccessibilityPanel.
 *
 * Renders the passenger's accessibility profile and the assessment of a journey against it. The
 * presentation rules live in `accessibilityViewModel`, which is unit-tested; this is the rendering
 * layer.
 *
 * The rule it must never break: **UNKNOWN is not rendered as PASS.** A green tick shown because
 * nobody recorded whether a station has a lift would send a passenger to a station they cannot use.
 * Each outcome carries a word, not only a colour, so it works without colour perception.
 */

import { Empty, ErrorState, Loading } from '../../components/common/DataStates.jsx';
import {
  A11Y_OUTCOME,
  buildAssessmentView,
  buildProfileFields,
  isProfileApplied,
} from '../../features/account/accessibilityViewModel.js';

const OUTCOME_STYLES = {
  [A11Y_OUTCOME.PASS]: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  [A11Y_OUTCOME.FAIL]: 'border-red-300 bg-red-50 text-red-900',
  [A11Y_OUTCOME.UNKNOWN]: 'border-slate-300 bg-slate-100 text-slate-700',
};

/** One need's outcome at one station. */
function NeedResult({ result }) {
  return (
    <li className={`flex items-center justify-between rounded border px-3 py-1.5 text-xs ${OUTCOME_STYLES[result.outcome]}`}>
      <span>
        {result.needLabel} <span className="opacity-70">at {result.station}</span>
      </span>
      {/* The symbol and the word together: the word is what carries meaning without colour. */}
      <span className="font-medium">
        <span aria-hidden="true" className="mr-1">{result.symbol}</span>
        {result.label}
      </span>
    </li>
  );
}

/** The tri-state profile editor. */
function ProfileFields({ profile, onChange }) {
  const fields = buildProfileFields(profile);

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-slate-800">Your accessibility needs</legend>
      <p className="text-xs text-slate-500">
        These are only used to check whether a journey suits you. They are never inferred, and you can
        change or delete them at any time.
      </p>
      {fields.map((field) => (
        <div key={field.name} className="flex items-center gap-3">
          <label className="flex-1 text-xs text-slate-700" htmlFor={`a11y-${field.name}`}>
            {field.label}
          </label>
          <select
            id={`a11y-${field.name}`}
            value={field.value === null ? 'unstated' : String(field.value)}
            onChange={(e) => onChange?.(field.name, e.target.value)}
            className="rounded border border-slate-300 px-2 py-1 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {/* "Not stated" is a real option, distinct from "not required". */}
            <option value="unstated">Not stated</option>
            <option value="true">Required</option>
            <option value="false">Not required</option>
          </select>
        </div>
      ))}
    </fieldset>
  );
}

/**
 * @param {object} props
 * @param {object} [props.assessment] the backend assessment for a journey
 * @param {object} [props.profile] the passenger's stored profile
 * @param {boolean} [props.loading]
 * @param {object} [props.error] an ApiError, when the request failed
 * @param {Function} [props.onChange] called when a need is edited
 * @param {Function} [props.onRetry]
 */
export default function AccessibilityPanel({
  assessment,
  profile,
  loading,
  error,
  onChange,
  onRetry,
}) {
  if (loading) return <Loading message="Checking accessibility…" />;

  if (error) {
    return (
      <ErrorState
        title="We could not check accessibility"
        message={error.message}
        correlationId={error.correlationId}
        onRetry={onRetry}
      />
    );
  }

  const view = assessment ? buildAssessmentView(assessment) : null;
  const applied = isProfileApplied(profile);

  return (
    <section aria-label="Accessibility" className="space-y-4">
      {!applied && (
        <p className="rounded border border-slate-200 bg-slate-50 p-2 text-xs text-slate-600">
          {/* Stated rather than silent: showing needs that are being ignored would mislead. */}
          Your accessibility needs are not being applied. Turn on consent below to use them.
        </p>
      )}

      <ProfileFields profile={profile} onChange={onChange} />

      {view && (
        <div>
          <div className={`rounded border p-3 ${OUTCOME_STYLES[view.overall.outcome]}`} role="status">
            <p className="text-sm font-medium">
              <span aria-hidden="true" className="mr-1">{view.overall.symbol}</span>
              {view.overall.label}
            </p>
            <p className="mt-0.5 text-xs">{view.message}</p>
          </div>

          {view.results.length > 0 && (
            <ul className="mt-2 list-none space-y-1 p-0">
              {view.results.map((result, index) => (
                <NeedResult key={`${result.need}-${result.station}-${index}`} result={result} />
              ))}
            </ul>
          )}
        </div>
      )}

      {!view && !loading && <Empty title="No accessibility check yet" message="Choose a journey to check it against your needs." />}
    </section>
  );
}
