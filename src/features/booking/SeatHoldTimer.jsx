import { useBooking } from '../../context/useBooking.js';
import { Clock, AlertTriangle } from 'lucide-react';
import { Progress } from '../../components/ui/Progress.jsx';
import { cn } from '../../utils/cn.js';

/** The payment window, in seconds. Mirrors the backend's 5-minute expiry for pending payments. */
const PAYMENT_WINDOW_SECONDS = 300;

/**
 * Countdown for the 5-minute window a customer has to complete payment.
 *
 * This is not a seat hold. Nothing is reserved on the server while the timer runs — the berth is
 * only claimed once payment is initiated, and the first customer to complete wins it. The timer is
 * therefore a deadline for paying, not a guarantee of availability, and the copy says so.
 */
export const SeatHoldTimer = () => {
  const { seatHoldTime, formatSeatHoldTime, isHoldExpiringSoon, isHoldExpired } = useBooking();

  if (seatHoldTime <= 0) return null;

  const progressPercent = Math.min(
    100,
    Math.max(0, (seatHoldTime / PAYMENT_WINDOW_SECONDS) * 100)
  );

  return (
    <div
      className={cn(
        'p-4 rounded-2xl border space-y-2.5 transition-all shadow-xs',
        isHoldExpired
          ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300'
          : isHoldExpiringSoon
          ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-900 text-amber-900 dark:text-amber-300'
          : 'bg-teal-50/70 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900 text-teal-950 dark:text-teal-200'
      )}
      role="timer"
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs">
          {isHoldExpiringSoon ? (
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          ) : (
            <Clock className="w-5 h-5 text-primary shrink-0" />
          )}
          <div>
            <span className="font-bold block text-sm leading-tight text-foreground">
              {isHoldExpired ? 'Payment Window Closed' : 'Time Left to Complete Payment'}
            </span>
            <span className="text-[11px] text-muted-foreground font-medium">
              {isHoldExpired
                ? 'Please start a new booking to reserve your seats'
                : 'Seats are confirmed on a first-come, first-served basis when payment completes'}
            </span>
          </div>
        </div>

        <div className="text-right">
          <span
            className={cn(
              'font-mono text-sm sm:text-base font-extrabold px-3 py-1.5 rounded-xl border tabular-nums',
              isHoldExpiringSoon
                ? 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-800'
                : 'bg-card text-primary border-border shadow-xs'
            )}
          >
            {formatSeatHoldTime()}
          </span>
        </div>
      </div>

      {!isHoldExpired && (
        <Progress
          value={progressPercent}
          className="h-1.5 bg-border/60"
          indicatorClassName={isHoldExpiringSoon ? 'bg-amber-500' : 'bg-primary'}
        />
      )}
    </div>
  );
};

export default SeatHoldTimer;
