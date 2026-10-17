/** Adapt the booking service DTO without inventing fares, times, or allocations. */
export function normalizeBooking(value) {
  const booking = value || {};
  const train = booking.train || {};
  return {
    ...booking,
    status: booking.status || booking.bookingStatus || 'UNKNOWN',
    journeyDate: booking.journeyDate || booking.travelDate,
    train: {
      ...train,
      trainNumber: train.trainNumber || booking.trainNumber,
      trainName: train.trainName || booking.trainName,
      fromStation: train.fromStation || { code: booking.originStationCode, city: booking.originStationCode },
      toStation: train.toStation || { code: booking.destinationStationCode, city: booking.destinationStationCode },
    },
    fareBreakdown: { ...booking.fareBreakdown, totalFare: booking.fareBreakdown?.totalFare ?? booking.totalFare ?? null },
    passengers: Array.isArray(booking.passengers) ? booking.passengers.map(p => ({ ...p, name: p.name || p.fullName })) : [],
  };
}

export function displayFare(value) {
  if (value == null || value === '' || !Number.isFinite(Number(value))) return 'Not available';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(value));
}

export function displaySeat(passenger) {
  const seat = passenger.allocatedSeat;
  if (typeof seat === 'string' && seat) return seat;
  if (seat && typeof seat === 'object') return [seat.coach, seat.seatNumber ?? seat.berthNumber, seat.berthType].filter(value => value != null && value !== '').join(' · ') || 'Not allocated';
  return passenger.seatNumber || passenger.berthNumber || 'Not allocated';
}
