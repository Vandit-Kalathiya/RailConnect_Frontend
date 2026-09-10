import React, { useState, useEffect } from 'react';
import { useUI } from '../../context/UIContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { bookingService } from '../../services/api/bookingService.js';
import { Tabs } from '../../components/ui/Tabs.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';
import { TripsHeaderToolbar } from './components/TripsHeaderToolbar.jsx';
import { TripGridCard } from './components/TripGridCard.jsx';
import { TripListRow } from './components/TripListRow.jsx';
import { TripDetailView } from './components/TripDetailView.jsx';
import { CancellationModal } from './CancellationModal.jsx';
import { RefundTracker } from './RefundTracker.jsx';
import { Ticket, History, CheckCircle2, RotateCcw } from 'lucide-react';

export const MyTripsPage = () => {
  const { setCurrentView } = useUI();
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('UPCOMING');
  const [bookings, setBookings] = useState([]);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    const loadTrips = async () => {
      setIsLoading(true);
      try {
        const res = await bookingService.getUserBookings(0, 50);
        const list = Array.isArray(res) ? res : res?.content || res?.data?.content || [];
        setBookings(list);
      } catch (err) {
        console.warn('Could not load user bookings from backend:', err);
        setBookings([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadTrips();
  }, [isAuthenticated]);

  // Selected Booking for Full Ticket Inspection
  const [selectedBookingForDetail, setSelectedBookingForDetail] = useState(null);

  // Cancellation and Refund Modal State
  const [selectedBookingForCancel, setSelectedBookingForCancel] = useState(null);
  const [selectedBookingForRefund, setSelectedBookingForRefund] = useState(null);

  const upcomingBookings = bookings.filter((b) => b.status === 'CONFIRMED' || b.status === 'RAC');
  const completedBookings = bookings.filter((b) => b.status === 'COMPLETED');
  const cancelledBookings = bookings.filter((b) => b.status === 'CANCELLED');

  const tabs = [
    { id: 'UPCOMING', label: 'Upcoming Journeys', icon: <Ticket className="w-4 h-4" />, count: upcomingBookings.length },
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
      b.pnr.toLowerCase().includes(q) ||
      b.train?.trainNumber.toLowerCase().includes(q) ||
      b.train?.trainName.toLowerCase().includes(q) ||
      b.train?.fromStation?.city.toLowerCase().includes(q) ||
      b.train?.toStation?.city.toLowerCase().includes(q)
    );
  });

  // If a booking is clicked, show Detailed View with Back navigation
  if (selectedBookingForDetail) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-20">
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
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-20">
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
      {filteredList.length === 0 ? (
        <EmptyState
          icon={<Ticket className="w-8 h-8" />}
          title={`No ${activeTab.toLowerCase()} bookings found${searchTerm ? ' matching your search' : ''}`}
          description="Ready for your next adventure? Search trains across India with guaranteed confirmed seats."
          actionText={searchTerm ? 'Clear Search' : 'Search Trains'}
          onAction={() => {
            if (searchTerm) setSearchTerm('');
            else setCurrentView('HOME');
          }}
        />
      ) : viewMode === 'grid' ? (
        /* Grid Layout (2 columns on md/lg, 3 columns on xl) */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredList.map((booking) => (
            <TripGridCard
              key={booking.id}
              booking={booking}
              onSelectBooking={setSelectedBookingForDetail}
              onOpenCancelModal={setSelectedBookingForCancel}
              onOpenRefundTracker={setSelectedBookingForRefund}
            />
          ))}
        </div>
      ) : (
        /* List Layout (High-density vertical rows) */
        <div className="space-y-3">
          {filteredList.map((booking) => (
            <TripListRow
              key={booking.id}
              booking={booking}
              onSelectBooking={setSelectedBookingForDetail}
            />
          ))}
        </div>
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
    </div>
  );
};
