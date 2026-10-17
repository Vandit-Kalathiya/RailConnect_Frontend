import { useCallback } from 'react';
import { Modal } from '../../components/ui/Modal.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { EmptyState, SkeletonLoader } from '../../components/ui/SkeletonLoader.jsx';
import { paymentService } from '../../services/api/payment.service.js';
import { RefundTimeline } from '../payment/components/RefundTimeline.jsx';
import { useAsyncResource } from '../../hooks/useAsyncResource.js';

export function RefundTracker({ booking, isOpen, onClose }) {
  const load = useCallback(async () => {
    let ids = [booking?.paymentId || booking?.payment?.id].filter(Boolean);
    if (!ids.length) {
      const response = booking?.id ? await paymentService.getPaymentsByBookingId(booking.id) : await paymentService.getPaymentsByPnr(booking.pnr);
      const payments = response?.data || response;
      if (!Array.isArray(payments)) throw new Error('Payment records could not be read.');
      ids = [...new Set(payments.map(payment => payment.id || payment.paymentId).filter(Boolean))];
    }
    const lists = await Promise.all(ids.map(async id => {
      const response = await paymentService.getRefundsByPaymentId(id);
      const refunds = response?.data || response;
      if (!Array.isArray(refunds)) throw new Error('Refund records could not be read.');
      return refunds;
    }));
    return lists.flat();
  }, [booking]);
  const { data, loading, error, refresh } = useAsyncResource(load, { enabled: Boolean(isOpen && booking) });
  if (!booking) return null;
  return <Modal isOpen={isOpen} onClose={onClose} title="Refund status" subtitle={`PNR ${booking.pnr}`} size="lg"><div className="space-y-5">
    {loading ? <div role="status" aria-label="Loading refund records"><SkeletonLoader count={2} /></div> : error ? <EmptyState title="Refund status is unavailable" description="We could not retrieve the refund records. This does not mean a refund has completed or failed." actionText="Try again" onAction={refresh} /> : <RefundTimeline totalPaid={booking.fareBreakdown?.totalFare ?? booking.totalFare} refunds={data || []} />}
    <div className="flex justify-end gap-3"><Button variant="secondary" disabled={loading} onClick={refresh}>Refresh</Button><Button onClick={onClose}>Close</Button></div>
  </div></Modal>;
}
export default RefundTracker;
