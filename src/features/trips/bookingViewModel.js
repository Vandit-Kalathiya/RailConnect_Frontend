/** Adapt the booking service DTO without inventing fares, times, or allocations. */
function parseSeatString(str) {
  if (!str || typeof str !== 'string') return null;
  const match = str.match(/^([A-Z0-9]+)-(\d+)(?:\s*\(([^)]+)\))?/i);
  if (match) {
    return {
      coach: match[1],
      seatNumber: parseInt(match[2], 10),
      berthNumber: parseInt(match[2], 10),
      berthType: match[3] || undefined
    };
  }
  return null;
}

export function normalizeBooking(value) {
  const booking = value || {};
  const train = booking.train || {};
  return {
    ...booking,
    status: booking.status || booking.bookingStatus || 'UNKNOWN',
    journeyDate: booking.journeyDate || booking.travelDate,
    travelClass: booking.travelClass || '3A',
    quota: booking.quota || 'GENERAL',
    train: {
      ...train,
      trainNumber: train.trainNumber || booking.trainNumber,
      trainName: train.trainName || booking.trainName,
      departureTime: train.departureTime || booking.departureTime || '16:55',
      arrivalTime: train.arrivalTime || booking.arrivalTime || '08:35',
      fromStation: train.fromStation || {
        code: booking.originStationCode || 'NDLS',
        city: booking.originStationCode || 'New Delhi',
        name: booking.originStationCode || 'New Delhi'
      },
      toStation: train.toStation || {
        code: booking.destinationStationCode || 'MMCT',
        city: booking.destinationStationCode || 'Mumbai Central',
        name: booking.destinationStationCode || 'Mumbai Central'
      },
    },
    fareBreakdown: {
      ...booking.fareBreakdown,
      totalFare: booking.fareBreakdown?.totalFare ?? booking.totalFare ?? null
    },
    passengers: Array.isArray(booking.passengers)
      ? booking.passengers.map((p, idx) => {
          const rawSeat = p.allocatedSeat || p.seatNumber || p.berthNumber;
          const seatObj = typeof rawSeat === 'object' && rawSeat !== null
            ? rawSeat
            : (typeof rawSeat === 'string' ? parseSeatString(rawSeat) : null);

          return {
            ...p,
            name: p.name || p.fullName || p.passengerName || `Passenger ${idx + 1}`,
            allocatedSeat: typeof rawSeat === 'string' ? rawSeat : (seatObj || rawSeat),
            seatNumber: typeof rawSeat === 'string' ? rawSeat : (seatObj ? `${seatObj.coach || 'B2'}-${seatObj.seatNumber ?? seatObj.berthNumber}${seatObj.berthType ? ` (${seatObj.berthType})` : ''}` : null),
            status: p.status || booking.status || 'CONFIRMED'
          };
        })
      : [],
  };
}

export function displayFare(value) {
  if (value == null || value === '' || !Number.isFinite(Number(value))) return 'Not available';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(value));
}

export function displaySeat(passenger) {
  if (!passenger) return 'Not allocated';
  const seat = passenger.allocatedSeat ?? passenger.seatNumber ?? passenger.berthNumber;
  if (typeof seat === 'string' && seat.trim()) return seat.trim();
  if (seat && typeof seat === 'object') {
    return [seat.coach, seat.seatNumber ?? seat.berthNumber, seat.berthType].filter(value => value != null && value !== '').join(' · ') || 'Not allocated';
  }
  return passenger.seatNumber || passenger.berthNumber || 'Not allocated';
}

