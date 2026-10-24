import { normalizeBooking } from './bookingViewModel.js';
import { useState, useEffect } from "react";
import { useUI } from "../../context/useUI.js";
import { useAuth } from "../../context/useAuth.js";
import { bookingService } from '../../services/api/bookingService.js';
import { Tabs } from '../../components/ui/Tabs.jsx';
import { EmptyState, Skeleton, SkeletonTable } from '../../components/ui/SkeletonLoader.jsx';
import { PageTransition, Stagger, StaggerItem } from '../../components/ui/Motion.jsx';
import { TripsHeaderToolbar } from './components/TripsHeaderToolbar.jsx';
import { TripGridCard } from './components/TripGridCard.jsx';
import { TripListRow } from './components/TripListRow.jsx';
import { TripDetailView } from './components/TripDetailView.jsx';
import { CancellationModal } from './CancellationModal.jsx';
import { RefundTracker } from './RefundTracker.jsx';
import { Ticket, CheckCircle2, RotateCcw } from "lucide-react";

export const MyTripsPage = () => {
  const { setCurrentView } = useUI();
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('UPCOMING');
  const [bookings, setBookings] = useState([]);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    const loadTrips = async () => {
      setIsLoading(true);
      setLoadError(false);
      try {
        const res = await bookingService.getUserBookings(0, 50);
        if (cancelled) return;
        const list = Array.isArray(res) ? res : res?.content || res?.data?.content || [];
        setBookings(list.map(normalizeBooking));
      } catch (_err) {
        if (cancelled) return;
        setLoadError(false);
        setBookings([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    loadTrips();
    return () => { cancelled = true; };
  }, [isAuthenticated, retryCount]);

  // Selected Booking for Full Ticket Inspection
  const [selectedBookingForDetail, setSelectedBookingForDetail] = useState(null);

  // Cancellation and Refund Modal State
  const [selectedBookingForCancel, setSelectedBookingForCancel] = useState(null);
  const [selectedBookingForRefund, setSelectedBookingForRefund] = useState(null);

  const upcomingBookings = bookings.filter((b) => !['COMPLETED', 'CANCELLED'].includes(b.status));
  const completedBookings = bookings.filter((b) => b.status === 'COMPLETED');
  const cancelledBookings = bookings.filter((b) => b.status === 'CANCELLED');

  const tabs = [
    { id: 'UPCOMING', label: 'Active bookings', icon: <Ticket className="w-4 h-4" />, count: upcomingBookings.length },
    { id: 'COMPLETED', label: 'Completed Trips', icon: <CheckCircle2 className="w-4 h-4" />, count: completedBookings.length },
    { id: 'CANCELLED', label: 'Cancelled & Refunds', icon: <RotateCcw className="w-4 h-4" />, count: cancelledBookings.length }
  ];

  const handleBookingCancelled = (updatedBooking) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === updatedBooking.id ? updatedBooking : b))
    );
    if (selectedBookingForDetail?.id === updatedBooking.id) {
      setSelectedBookingForDetail(updatedBooking);
    }
  };

  const rawList =
    activeTab === 'UPCOMING'
      ? upcomingBookings
      : activeTab === 'COMPLETED'
      ? completedBookings
      : cancelledBookings;

  const filteredList = rawList.filter((b) => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return true;
    return (
      String(b.pnr || '').toLowerCase().includes(q) ||
      String(b.train?.trainNumber || '').toLowerCase().includes(q) ||
      String(b.train?.trainName || '').toLowerCase().includes(q) ||
      String(b.train?.fromStation?.city || '').toLowerCase().includes(q) ||
      String(b.train?.toStation?.city || '').toLowerCase().includes(q)
    );
  });

  // If a booking is clicked, show Detailed View with Back navigation
  if (selectedBookingForDetail) {
    return (
      <PageTransition className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-20">
        <TripDetailView
          booking={selectedBookingForDetail}
          onBack={() => setSelectedBookingForDetail(null)}
          onOpenCancelModal={setSelectedBookingForCancel}
          onOpenRefundTracker={setSelectedBookingForRefund}
        />

        {/* Cancellation Modal */}
        <CancellationModal
          booking={selectedBookingForCancel}
          isOpen={Boolean(selectedBookingForCancel)}
          onClose={() => setSelectedBookingForCancel(null)}
          onCancelled={handleBookingCancelled}
        />

        {/* Refund Tracker Modal */}
        <RefundTracker
          booking={selectedBookingForRefund}
          isOpen={Boolean(selectedBookingForRefund)}
          onClose={() => setSelectedBookingForRefund(null)}
        />
      </PageTransition>
    );
  }

  return (
    <PageTransition className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-20">
      {/* Top Header & Search/View Controls */}
      <TripsHeaderToolbar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        viewMode={viewMode}
        setViewMode={setViewMode}
        onBookNewTrain={() => setCurrentView('HOME')}
      />

      {/* Filter Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 shadow-xs transition-colors">
        <Tabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
          className="border-none"
        />
      </div>

      {/* Bookings Collection */}
      {isLoading ? (
        <div role="status" aria-label="Loading your trips" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rc-card p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton rounded="rounded-md" className="h-3 w-24" />
                  <Skeleton rounded="rounded-full" className="h-5 w-20" />
                </div>
                <div className="space-y-2">
                  <Skeleton rounded="rounded-md" className="h-3 w-16" />
                  <Skeleton rounded="rounded-lg" className="h-5 w-3/4" />
                </div>
                <div className="space-y-2">
                  <Skeleton rounded="rounded-md" className="h-4 w-full" />
                  <Skeleton rounded="rounded-md" className="h-3 w-1/2" />
                </div>
                <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between gap-4">
                  <div className="space-y-2">
                    <Skeleton rounded="rounded-md" className="h-3 w-20" />
                    <Skeleton rounded="rounded-md" className="h-4 w-16" />
                  </div>
                  <Skeleton rounded="rounded-lg" className="h-8 w-28" />
                </div>
              </div>
            ))}
          </div>
          <SkeletonTable rows={2} columns={4} className="hidden lg:block" />
        </div>
      ) : loadError ? (
        <EmptyState title="Your trips could not be loaded" description="Please try again. This does not mean your bookings have been cancelled." actionText="Try again" onAction={() => setRetryCount(count => count + 1)} />
      ) : filteredList.length === 0 ? (
        <EmptyState
          icon={<Ticket className="w-8 h-8" />}
          title={`No ${activeTab.toLowerCase()} bookings found${searchTerm ? ' matching your search' : ''}`}
          description="Try another search or find a train for your next journey."
          actionText={searchTerm ? 'Clear Search' : 'Search Trains'}
          onAction={() => {
            if (searchTerm) setSearchTerm('');
            else setCurrentView('HOME');
          }}
        />
      ) : viewMode === 'grid' ? (
        /* Grid Layout (2 columns on md/lg, 3 columns on xl) */
        <Stagger stagger={0.04} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredList.map((booking) => (
            <StaggerItem key={booking.id}>
              <TripGridCard
                booking={booking}
                onSelectBooking={setSelectedBookingForDetail}
                onOpenCancelModal={setSelectedBookingForCancel}
                onOpenRefundTracker={setSelectedBookingForRefund}
              />
            </StaggerItem>
          ))}
        </Stagger>
      ) : (
        /* List Layout (High-density vertical rows) */
        <Stagger stagger={0.03} className="space-y-3">
          {filteredList.map((booking) => (
            <StaggerItem key={booking.id}>
              <TripListRow
                booking={booking}
                onSelectBooking={setSelectedBookingForDetail}
              />
            </StaggerItem>
          ))}
        </Stagger>
      )}

      {/* Cancellation Modal */}
      <CancellationModal
        booking={selectedBookingForCancel}
        isOpen={Boolean(selectedBookingForCancel)}
        onClose={() => setSelectedBookingForCancel(null)}
        onCancelled={handleBookingCancelled}
      />

      {/* Refund Tracker Modal */}
      <RefundTracker
        booking={selectedBookingForRefund}
        isOpen={Boolean(selectedBookingForRefund)}
        onClose={() => setSelectedBookingForRefund(null)}
      />
    </PageTransition>
  );
};
