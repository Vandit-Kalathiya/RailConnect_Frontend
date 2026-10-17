import { useState } from 'react';
import { Modal } from '../../components/ui/Modal.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { useNotification } from '../../context/useNotification.js';
import { bookingService } from '../../services/api/bookingService.js';
import { normalizeBooking, displayFare } from './bookingViewModel.js';

export function CancellationModal({ booking, isOpen, ...props }) {
  return isOpen && booking ? <CancellationContent key={booking.pnr || booking.id} booking={normalizeBooking(booking)} {...props} /> : null;
}

function CancellationContent({ booking, onClose, onCancelled }) {
  const { showToast } = useNotification();
  const [reason, setReason] = useState('CHANGE_OF_PLANS');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  async function cancel() {
    if (processing) return;
    setProcessing(true);
    setError('');
    try {
      const response = await bookingService.cancelBooking(booking.pnr, { reason });
      const cancellation = response?.data || response;
      if (!cancellation?.bookingId && !cancellation?.pnr) throw new Error('Cancellation could not be confirmed. Refresh your booking status before trying again.');
      onCancelled?.({ ...booking, status: 'CANCELLED', cancellation, refundAmount: cancellation.refundAmount });
      showToast('success', 'Booking cancelled', cancellation.refundAmount != null ? `Refund recorded: ${displayFare(cancellation.refundAmount)}. Check the refund tracker for settlement status.` : 'Check the refund tracker for settlement status.');
      onClose();
    } catch (failure) {
      setError(failure.message || 'Cancellation could not be confirmed. Check your booking status before retrying.');
    } finally { setProcessing(false); }
  }
  return <Modal isOpen onClose={processing ? () => {} : onClose} title="Cancel this booking?" subtitle={`PNR ${booking.pnr}`} role="alertdialog" showClose={!processing}>
    <div className="space-y-5">
      <p className="text-sm text-slate-600 dark:text-slate-300">This cancels the entire booking for all {booking.passengers.length || ''} passengers. Cancelled seats cannot be restored.</p>
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-2 text-sm"><p className="font-semibold">{booking.train.trainName || booking.train.trainNumber}</p><p>{booking.train.fromStation?.code} → {booking.train.toStation?.code} · {booking.journeyDate}</p><p>Booking total: <span className="tabular-nums">{displayFare(booking.fareBreakdown.totalFare)}</span></p></div>
      <Select label="Reason for cancellation" value={reason} onChange={event => setReason(event.target.value)} disabled={processing} options={[{ value: 'CHANGE_OF_PLANS', label: 'Change of plans' }, { value: 'TRAIN_DELAYED', label: 'Train delayed or schedule changed' }, { value: 'ALTERNATIVE_TRANSPORT', label: 'Alternative transport' }, { value: 'MEDICAL_EMERGENCY', label: 'Medical emergency' }]} />
      <p className="text-sm text-slate-500 dark:text-slate-400">The service calculates any cancellation fee and refund when you confirm. A refund amount has not been quoted yet.</p>
      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">{error}</p>}
      <div className="flex flex-col-reverse sm:flex-row justify-end gap-3"><Button variant="secondary" onClick={onClose} disabled={processing}>Keep booking</Button><Button variant="danger" onClick={cancel} isLoading={processing}>Cancel entire booking</Button></div>
    </div>
  </Modal>;
}
