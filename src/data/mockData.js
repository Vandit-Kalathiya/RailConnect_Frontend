export const STATIONS = [
  { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad', state: 'Gujarat', zone: 'WR', platforms: 12 },
  { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai', state: 'Maharashtra', zone: 'WR', platforms: 9 },
  { code: 'BDTS', name: 'Bandra Terminus', city: 'Mumbai', state: 'Maharashtra', zone: 'WR', platforms: 7 },
  { code: 'CSMT', name: 'Chhatrapati Shivaji Maharaj Terminus', city: 'Mumbai', state: 'Maharashtra', zone: 'CR', platforms: 18 },
  { code: 'NDLS', name: 'New Delhi', city: 'New Delhi', state: 'Delhi', zone: 'NR', platforms: 16 },
  { code: 'NZM', name: 'Hazrat Nizamuddin', city: 'Delhi', state: 'Delhi', zone: 'NR', platforms: 9 },
  { code: 'BRC', name: 'Vadodara Junction', city: 'Vadodara', state: 'Gujarat', zone: 'WR', platforms: 7 },
  { code: 'ST', name: 'Surat', city: 'Surat', state: 'Gujarat', zone: 'WR', platforms: 4 },
  { code: 'PUNE', name: 'Pune Junction', city: 'Pune', state: 'Maharashtra', zone: 'CR', platforms: 6 },
  { code: 'JP', name: 'Jaipur Junction', city: 'Jaipur', state: 'Rajasthan', zone: 'NWR', platforms: 8 },
  { code: 'SBC', name: 'KSR Bengaluru City', city: 'Bengaluru', state: 'Karnataka', zone: 'SWR', platforms: 10 },
  { code: 'MAS', name: 'MGR Chennai Central', city: 'Chennai', state: 'Tamil Nadu', zone: 'SR', platforms: 12 },
  { code: 'HWH', name: 'Howrah Junction', city: 'Kolkata', state: 'West Bengal', zone: 'ER', platforms: 23 },
  { code: 'BSB', name: 'Varanasi Junction', city: 'Varanasi', state: 'Uttar Pradesh', zone: 'NR', platforms: 9 },
  { code: 'MAO', name: 'Madgaon Junction', city: 'Goa', state: 'Goa', zone: 'KR', platforms: 4 },
  { code: 'CNB', name: 'Kanpur Central', city: 'Kanpur', state: 'Uttar Pradesh', zone: 'NCR', platforms: 10 },
  { code: 'PNBE', name: 'Patna Junction', city: 'Patna', state: 'Bihar', zone: 'ECR', platforms: 10 }
];

export const MOCK_TRAINS = [
  {
    id: 'TR-20902',
    trainNumber: '20902',
    trainName: 'Vande Bharat Express',
    type: 'VANDE_BHARAT',
    fromStation: STATIONS[0], // ADI
    toStation: STATIONS[1],   // MMCT
    departureTime: '15:00',
    arrivalTime: '20:25',
    duration: '5h 25m',
    distanceKm: 493,
    runningDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
    pantryAvailable: true,
    onTimeRating: 98,
    aiRecommendation: {
      tag: 'FASTEST & PREMIUM',
      reason: 'Saves 2h 15m vs regular express. 98% on-time record. Complimentary gourmet snacks.',
      score: 96
    },
    coaches: [
      { coachId: 'C1', travelClass: 'CC', totalBerths: 78, layout: 'CC' },
      { coachId: 'C2', travelClass: 'CC', totalBerths: 78, layout: 'CC' },
      { coachId: 'C3', travelClass: 'CC', totalBerths: 78, layout: 'CC' },
      { coachId: 'E1', travelClass: 'EC', totalBerths: 52, layout: 'EC' }
    ],
    classes: [
      {
        travelClass: 'CC',
        fare: 1390,
        status: 'AVAILABLE',
        availableSeats: 48,
        confirmationProbability: 100,
        cancellationRefundEstimated: 1210,
        cateringIncluded: true,
        freeCancellationAvailable: true
      },
      {
        travelClass: 'EC',
        fare: 2615,
        status: 'AVAILABLE',
        availableSeats: 14,
        confirmationProbability: 100,
        cancellationRefundEstimated: 2435,
        cateringIncluded: true,
        freeCancellationAvailable: true
      }
    ],
    stops: [
      { stationCode: 'ADI', stationName: 'Ahmedabad Jn', day: 1, arrivalTime: '15:00', departureTime: '15:00', haltMinutes: 0, distanceKm: 0, platform: '1' },
      { stationCode: 'BRC', stationName: 'Vadodara Jn', day: 1, arrivalTime: '15:53', departureTime: '15:56', haltMinutes: 3, distanceKm: 100, platform: '2' },
      { stationCode: 'ST', stationName: 'Surat', day: 1, arrivalTime: '17:10', departureTime: '17:13', haltMinutes: 3, distanceKm: 230, platform: '1' },
      { stationCode: 'BVI', stationName: 'Borivali', day: 1, arrivalTime: '19:32', departureTime: '19:34', haltMinutes: 2, distanceKm: 463, platform: '7' },
      { stationCode: 'MMCT', stationName: 'Mumbai Central', day: 1, arrivalTime: '20:25', departureTime: '20:25', haltMinutes: 0, distanceKm: 493, platform: '5' }
    ]
  },
  {
    id: 'TR-12932',
    trainNumber: '12932',
    trainName: 'Ahmedabad - Mumbai AC Double Decker',
    type: 'SUPERFAST',
    fromStation: STATIONS[0], // ADI
    toStation: STATIONS[1],   // MMCT
    departureTime: '06:00',
    arrivalTime: '13:05',
    duration: '7h 05m',
    distanceKm: 493,
    runningDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
    pantryAvailable: true,
    onTimeRating: 92,
    aiRecommendation: {
      tag: 'BEST MORNING TIMING',
      reason: 'Ideal for same-day business trip. Arrives Mumbai Central before 1:15 PM.',
      score: 91
    },
    coaches: [
      { coachId: 'C1', travelClass: 'CC', totalBerths: 120, layout: 'CC' },
      { coachId: 'C2', travelClass: 'CC', totalBerths: 120, layout: 'CC' }
    ],
    classes: [
      {
        travelClass: 'CC',
        fare: 675,
        status: 'AVAILABLE',
        availableSeats: 112,
        confirmationProbability: 100,
        cancellationRefundEstimated: 555,
        cateringIncluded: false,
        freeCancellationAvailable: true
      },
      {
        travelClass: 'EC',
        fare: 1540,
        status: 'AVAILABLE',
        availableSeats: 26,
        confirmationProbability: 100,
        cancellationRefundEstimated: 1360,
        cateringIncluded: false,
        freeCancellationAvailable: true
      }
    ],
    stops: [
      { stationCode: 'ADI', stationName: 'Ahmedabad Jn', day: 1, arrivalTime: '06:00', departureTime: '06:00', haltMinutes: 0, distanceKm: 0, platform: '6' },
      { stationCode: 'BRC', stationName: 'Vadodara Jn', day: 1, arrivalTime: '07:37', departureTime: '07:42', haltMinutes: 5, distanceKm: 100, platform: '3' },
      { stationCode: 'ST', stationName: 'Surat', day: 1, arrivalTime: '09:27', departureTime: '09:32', haltMinutes: 5, distanceKm: 230, platform: '2' },
      { stationCode: 'BVI', stationName: 'Borivali', day: 1, arrivalTime: '12:28', departureTime: '12:30', haltMinutes: 2, distanceKm: 463, platform: '7' },
      { stationCode: 'MMCT', stationName: 'Mumbai Central', day: 1, arrivalTime: '13:05', departureTime: '13:05', haltMinutes: 0, distanceKm: 493, platform: '3' }
    ]
  },
  {
    id: 'TR-12902',
    trainNumber: '12902',
    trainName: 'Gujarat Mail Superfast Express',
    type: 'SUPERFAST',
    fromStation: STATIONS[0], // ADI
    toStation: STATIONS[1],   // MMCT
    departureTime: '22:50',
    arrivalTime: '06:15',
    duration: '7h 25m',
    distanceKm: 493,
    runningDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    pantryAvailable: false,
    onTimeRating: 95,
    aiRecommendation: {
      tag: 'BEST OVERNIGHT SLEEPER',
      reason: 'Zero workday lost. Board at night and wake up refreshed in Mumbai at 6:15 AM.',
      score: 95
    },
    coaches: [
      { coachId: 'S1', travelClass: 'SL', totalBerths: 72, layout: 'SL' },
      { coachId: 'B1', travelClass: '3A', totalBerths: 64, layout: '3A' },
      { coachId: 'B2', travelClass: '3A', totalBerths: 64, layout: '3A' },
      { coachId: 'A1', travelClass: '2A', totalBerths: 48, layout: '2A' },
      { coachId: 'H1', travelClass: '1A', totalBerths: 24, layout: '1A' }
    ],
    classes: [
      {
        travelClass: 'SL',
        fare: 310,
        status: 'AVAILABLE',
        availableSeats: 32,
        confirmationProbability: 100,
        cancellationRefundEstimated: 250,
        cateringIncluded: false,
        freeCancellationAvailable: true
      },
      {
        travelClass: '3E',
        fare: 760,
        status: 'AVAILABLE',
        availableSeats: 19,
        confirmationProbability: 100,
        cancellationRefundEstimated: 640,
        cateringIncluded: false,
        freeCancellationAvailable: true
      },
      {
        travelClass: '3A',
        fare: 835,
        status: 'AVAILABLE',
        availableSeats: 42,
        confirmationProbability: 100,
        cancellationRefundEstimated: 715,
        cateringIncluded: false,
        freeCancellationAvailable: true
      },
      {
        travelClass: '2A',
        fare: 1195,
        status: 'RAC',
        availableSeats: 0,
        racNumber: 4,
        confirmationProbability: 92,
        cancellationRefundEstimated: 1075,
        cateringIncluded: false,
        freeCancellationAvailable: true
      },
      {
        travelClass: '1A',
        fare: 2010,
        status: 'AVAILABLE',
        availableSeats: 6,
        confirmationProbability: 100,
        cancellationRefundEstimated: 1830,
        cateringIncluded: false,
        freeCancellationAvailable: true
      }
    ],
    stops: [
      { stationCode: 'ADI', stationName: 'Ahmedabad Jn', day: 1, arrivalTime: '22:50', departureTime: '22:50', haltMinutes: 0, distanceKm: 0, platform: '1' },
      { stationCode: 'BRC', stationName: 'Vadodara Jn', day: 2, arrivalTime: '00:30', departureTime: '00:35', haltMinutes: 5, distanceKm: 100, platform: '1' },
      { stationCode: 'ST', stationName: 'Surat', day: 2, arrivalTime: '02:05', departureTime: '02:10', haltMinutes: 5, distanceKm: 230, platform: '1' },
      { stationCode: 'BVI', stationName: 'Borivali', day: 2, arrivalTime: '05:35', departureTime: '05:38', haltMinutes: 3, distanceKm: 463, platform: '8' },
      { stationCode: 'MMCT', stationName: 'Mumbai Central', day: 2, arrivalTime: '06:15', departureTime: '06:15', haltMinutes: 0, distanceKm: 493, platform: '2' }
    ]
  },
  {
    id: 'TR-12952',
    trainNumber: '12952',
    trainName: 'New Delhi - Mumbai Tejas Rajdhani',
    type: 'RAJDHANI',
    fromStation: STATIONS[4], // NDLS
    toStation: STATIONS[1],   // MMCT
    departureTime: '16:55',
    arrivalTime: '08:35',
    duration: '15h 40m',
    distanceKm: 1386,
    runningDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    pantryAvailable: true,
    onTimeRating: 97,
    aiRecommendation: {
      tag: 'FLAGSHIP LUXURY',
      reason: 'Tejas smart coaches, automatic sensory doors, onboard Wi-Fi & fine dining.',
      score: 98
    },
    coaches: [
      { coachId: 'B1', travelClass: '3A', totalBerths: 64, layout: '3A' },
      { coachId: 'B2', travelClass: '3A', totalBerths: 64, layout: '3A' },
      { coachId: 'A1', travelClass: '2A', totalBerths: 48, layout: '2A' },
      { coachId: 'H1', travelClass: '1A', totalBerths: 24, layout: '1A' }
    ],
    classes: [
      {
        travelClass: '3A',
        fare: 2360,
        status: 'AVAILABLE',
        availableSeats: 64,
        confirmationProbability: 100,
        cancellationRefundEstimated: 2180,
        cateringIncluded: true,
        freeCancellationAvailable: true
      },
      {
        travelClass: '2A',
        fare: 3410,
        status: 'AVAILABLE',
        availableSeats: 18,
        confirmationProbability: 100,
        cancellationRefundEstimated: 3230,
        cateringIncluded: true,
        freeCancellationAvailable: true
      },
      {
        travelClass: '1A',
        fare: 5490,
        status: 'WL',
        availableSeats: 0,
        wlNumber: 6,
        confirmationProbability: 74,
        cancellationRefundEstimated: 5310,
        cateringIncluded: true,
        freeCancellationAvailable: true
      }
    ],
    stops: [
      { stationCode: 'NDLS', stationName: 'New Delhi', day: 1, arrivalTime: '16:55', departureTime: '16:55', haltMinutes: 0, distanceKm: 0, platform: '2' },
      { stationCode: 'KOTA', stationName: 'Kota Jn', day: 1, arrivalTime: '21:30', departureTime: '21:40', haltMinutes: 10, distanceKm: 466, platform: '1' },
      { stationCode: 'RTM', stationName: 'Ratlam Jn', day: 2, arrivalTime: '00:55', departureTime: '01:00', haltMinutes: 5, distanceKm: 732, platform: '4' },
      { stationCode: 'BRC', stationName: 'Vadodara Jn', day: 2, arrivalTime: '04:20', departureTime: '04:30', haltMinutes: 10, distanceKm: 993, platform: '1' },
      { stationCode: 'ST', stationName: 'Surat', day: 2, arrivalTime: '05:53', departureTime: '05:58', haltMinutes: 5, distanceKm: 1123, platform: '1' },
      { stationCode: 'MMCT', stationName: 'Mumbai Central', day: 2, arrivalTime: '08:35', departureTime: '08:35', haltMinutes: 0, distanceKm: 1386, platform: '1' }
    ]
  },
  {
    id: 'TR-12009',
    trainNumber: '12009',
    trainName: 'Mumbai - Ahmedabad Shatabdi Express',
    type: 'SHATABDI',
    fromStation: STATIONS[1], // MMCT
    toStation: STATIONS[0],   // ADI
    departureTime: '06:20',
    arrivalTime: '12:45',
    duration: '6h 25m',
    distanceKm: 493,
    runningDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
    pantryAvailable: true,
    onTimeRating: 96,
    aiRecommendation: {
      tag: 'FAST EXECUTIVE COMMUTE',
      reason: 'Rapid morning intercity connectivity with full breakfast and tea included.',
      score: 93
    },
    coaches: [
      { coachId: 'C1', travelClass: 'CC', totalBerths: 78, layout: 'CC' },
      { coachId: 'C2', travelClass: 'CC', totalBerths: 78, layout: 'CC' },
      { coachId: 'E1', travelClass: 'EC', totalBerths: 52, layout: 'EC' }
    ],
    classes: [
      {
        travelClass: 'CC',
        fare: 1020,
        status: 'AVAILABLE',
        availableSeats: 88,
        confirmationProbability: 100,
        cancellationRefundEstimated: 840,
        cateringIncluded: true,
        freeCancellationAvailable: true
      },
      {
        travelClass: 'EC',
        fare: 2190,
        status: 'AVAILABLE',
        availableSeats: 22,
        confirmationProbability: 100,
        cancellationRefundEstimated: 2010,
        cateringIncluded: true,
        freeCancellationAvailable: true
      }
    ],
    stops: [
      { stationCode: 'MMCT', stationName: 'Mumbai Central', day: 1, arrivalTime: '06:20', departureTime: '06:20', haltMinutes: 0, distanceKm: 0, platform: '1' },
      { stationCode: 'BVI', stationName: 'Borivali', day: 1, arrivalTime: '06:48', departureTime: '06:50', haltMinutes: 2, distanceKm: 30, platform: '6' },
      { stationCode: 'ST', stationName: 'Surat', day: 1, arrivalTime: '09:22', departureTime: '09:25', haltMinutes: 3, distanceKm: 263, platform: '1' },
      { stationCode: 'BRC', stationName: 'Vadodara Jn', day: 1, arrivalTime: '10:45', departureTime: '10:48', haltMinutes: 3, distanceKm: 393, platform: '2' },
      { stationCode: 'ADI', stationName: 'Ahmedabad Jn', day: 1, arrivalTime: '12:45', departureTime: '12:45', haltMinutes: 0, distanceKm: 493, platform: '1' }
    ]
  }
];

export const CURRENT_USER = {
  id: 'USR-89214',
  name: 'Viraj Sharma',
  email: 'viraj.sharma@example.com',
  phone: '+91 98765 43210',
  role: 'CUSTOMER',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  railCredits: 1450,
  kycVerified: true,
  preferences: {
    preferredClass: '3A',
    preferredBerth: 'LOWER',
    mealPreference: 'VEG',
    smsAlerts: true,
    whatsappUpdates: true
  },
  savedPassengers: [
    {
      id: 'PSG-1',
      name: 'Viraj Sharma',
      age: 29,
      gender: 'MALE',
      berthPreference: 'LOWER',
      foodPreference: 'VEG',
      idType: 'AADHAAR',
      idNumber: '•••• •••• 8412'
    },
    {
      id: 'PSG-2',
      name: 'Pooja Sharma',
      age: 27,
      gender: 'FEMALE',
      berthPreference: 'SIDE_LOWER',
      foodPreference: 'VEG',
      idType: 'AADHAAR',
      idNumber: '•••• •••• 9104'
    },
    {
      id: 'PSG-3',
      name: 'Ramesh Sharma',
      age: 64,
      gender: 'MALE',
      berthPreference: 'LOWER',
      foodPreference: 'VEG',
      seniorCitizenDiscount: true,
      idType: 'AADHAAR',
      idNumber: '•••• •••• 1120'
    }
  ]
};

export const INITIAL_BOOKINGS = [
  {
    id: 'BK-99104',
    pnr: '8427195632',
    train: MOCK_TRAINS[0], // Vande Bharat ADI -> MMCT
    journeyDate: '2026-08-22',
    travelClass: 'CC',
    quota: 'GN',
    status: 'CONFIRMED',
    bookingTimestamp: '2026-08-15T14:20:00Z',
    paymentId: 'TXN-908124',
    paymentMethod: 'UPI',
    currentStatusNote: 'Confirmed (Coach C2, Seats 41, 42)',
    passengers: [
      {
        id: 'PSG-1',
        name: 'Viraj Sharma',
        age: 29,
        gender: 'MALE',
        berthPreference: 'WINDOW',
        foodPreference: 'VEG',
        allocatedSeat: { coach: 'C2', berthNumber: 41, berthType: 'WINDOW', status: 'CNF' }
      },
      {
        id: 'PSG-2',
        name: 'Pooja Sharma',
        age: 27,
        gender: 'FEMALE',
        berthPreference: 'AISLE',
        foodPreference: 'VEG',
        allocatedSeat: { coach: 'C2', berthNumber: 42, berthType: 'AISLE', status: 'CNF' }
      }
    ],
    fareBreakdown: {
      baseFare: 2780,
      reservationFee: 80,
      superfastCharge: 90,
      dynamicPricing: 0,
      gst: 148,
      tatkalCharge: 0,
      travelInsurance: 2,
      discount: 100,
      totalFare: 3000,
      refundableEstimate: 2760
    }
  },
  {
    id: 'BK-78190',
    pnr: '4518293012',
    train: MOCK_TRAINS[2], // Gujarat Mail
    journeyDate: '2026-08-28',
    travelClass: '3A',
    quota: 'GN',
    status: 'RAC',
    bookingTimestamp: '2026-08-16T11:00:00Z',
    paymentId: 'TXN-881203',
    paymentMethod: 'CARD',
    currentStatusNote: 'Moved from WL 18 to RAC 2. High confirmation chance (94%).',
    passengers: [
      {
        id: 'PSG-1',
        name: 'Viraj Sharma',
        age: 29,
        gender: 'MALE',
        berthPreference: 'LOWER',
        foodPreference: 'VEG',
        allocatedSeat: { coach: 'B2', berthNumber: 34, berthType: 'SIDE_LOWER', status: 'RAC' }
      }
    ],
    fareBreakdown: {
      baseFare: 835,
      reservationFee: 40,
      superfastCharge: 45,
      dynamicPricing: 0,
      gst: 46,
      tatkalCharge: 0,
      travelInsurance: 1,
      discount: 0,
      totalFare: 967,
      refundableEstimate: 847
    }
  },
  {
    id: 'BK-88412',
    pnr: '6320194810',
    train: MOCK_TRAINS[1], // Vande Bharat MMCT -> ADI
    journeyDate: '2026-09-02',
    travelClass: 'EC',
    quota: 'GN',
    status: 'CONFIRMED',
    bookingTimestamp: '2026-08-17T16:45:00Z',
    paymentId: 'TXN-918234',
    paymentMethod: 'UPI',
    currentStatusNote: 'Confirmed (Coach E1, Seat 12)',
    passengers: [
      {
        id: 'PSG-1',
        name: 'Viraj Sharma',
        age: 29,
        gender: 'MALE',
        berthPreference: 'WINDOW',
        foodPreference: 'VEG',
        allocatedSeat: { coach: 'E1', berthNumber: 12, berthType: 'WINDOW', status: 'CNF' }
      }
    ],
    fareBreakdown: {
      baseFare: 2450,
      reservationFee: 60,
      superfastCharge: 75,
      dynamicPricing: 0,
      gst: 125,
      tatkalCharge: 0,
      travelInsurance: 1,
      discount: 150,
      totalFare: 2561,
      refundableEstimate: 2380
    }
  },
  {
    id: 'BK-55219',
    pnr: '7820194821',
    train: MOCK_TRAINS[3], // Tejas Rajdhani NDLS -> MMCT
    journeyDate: '2026-07-14',
    travelClass: '3A',
    quota: 'GN',
    status: 'COMPLETED',
    bookingTimestamp: '2026-07-02T09:15:00Z',
    paymentId: 'TXN-712849',
    paymentMethod: 'UPI',
    currentStatusNote: 'Journey successfully completed on 15 Jul 2026.',
    passengers: [
      {
        id: 'PSG-1',
        name: 'Viraj Sharma',
        age: 29,
        gender: 'MALE',
        berthPreference: 'LOWER',
        foodPreference: 'VEG',
        allocatedSeat: { coach: 'B3', berthNumber: 17, berthType: 'LOWER', status: 'CNF' }
      }
    ],
    fareBreakdown: {
      baseFare: 2360,
      reservationFee: 40,
      superfastCharge: 45,
      dynamicPricing: 120,
      gst: 128,
      tatkalCharge: 0,
      travelInsurance: 1,
      discount: 100,
      totalFare: 2594,
      refundableEstimate: 0
    }
  },
  {
    id: 'BK-41092',
    pnr: '2109847120',
    train: MOCK_TRAINS[4], // Shatabdi Express
    journeyDate: '2026-06-18',
    travelClass: 'CC',
    quota: 'GN',
    status: 'COMPLETED',
    bookingTimestamp: '2026-06-10T12:00:00Z',
    paymentId: 'TXN-651290',
    paymentMethod: 'NET_BANKING',
    currentStatusNote: 'Journey successfully completed on 18 Jun 2026.',
    passengers: [
      {
        id: 'PSG-1',
        name: 'Viraj Sharma',
        age: 29,
        gender: 'MALE',
        berthPreference: 'AISLE',
        foodPreference: 'VEG',
        allocatedSeat: { coach: 'C1', berthNumber: 22, berthType: 'AISLE', status: 'CNF' }
      }
    ],
    fareBreakdown: {
      baseFare: 1120,
      reservationFee: 40,
      superfastCharge: 45,
      dynamicPricing: 0,
      gst: 60,
      tatkalCharge: 0,
      travelInsurance: 1,
      discount: 0,
      totalFare: 1266,
      refundableEstimate: 0
    }
  },
  {
    id: 'BK-33019',
    pnr: '9928104512',
    train: MOCK_TRAINS[2], // Gujarat Mail
    journeyDate: '2026-05-24',
    travelClass: '2A',
    quota: 'GN',
    status: 'CANCELLED',
    bookingTimestamp: '2026-05-18T10:30:00Z',
    paymentId: 'TXN-590123',
    paymentMethod: 'UPI',
    currentStatusNote: 'Cancelled by user on 20 May 2026. Refund of ₹1,420 settled.',
    passengers: [
      {
        id: 'PSG-1',
        name: 'Viraj Sharma',
        age: 29,
        gender: 'MALE',
        berthPreference: 'LOWER',
        foodPreference: 'VEG',
        allocatedSeat: { coach: 'A1', berthNumber: 15, berthType: 'LOWER', status: 'CAN' }
      }
    ],
    fareBreakdown: {
      baseFare: 1520,
      reservationFee: 50,
      superfastCharge: 45,
      dynamicPricing: 0,
      gst: 80,
      tatkalCharge: 0,
      travelInsurance: 1,
      discount: 0,
      totalFare: 1696,
      refundableEstimate: 1420
    }
  },
  {
    id: 'BK-29104',
    pnr: '3318290451',
    train: MOCK_TRAINS[0], // Vande Bharat
    journeyDate: '2026-04-12',
    travelClass: 'CC',
    quota: 'GN',
    status: 'CANCELLED',
    bookingTimestamp: '2026-04-05T08:00:00Z',
    paymentId: 'TXN-481902',
    paymentMethod: 'RAIL_CREDITS',
    currentStatusNote: 'Cancelled. 100% instant refund of ₹1,365 credited to RailCredits + 5% bonus.',
    passengers: [
      {
        id: 'PSG-1',
        name: 'Viraj Sharma',
        age: 29,
        gender: 'MALE',
        berthPreference: 'WINDOW',
        foodPreference: 'VEG',
        allocatedSeat: { coach: 'C1', berthNumber: 35, berthType: 'WINDOW', status: 'CAN' }
      }
    ],
    fareBreakdown: {
      baseFare: 1390,
      reservationFee: 40,
      superfastCharge: 45,
      dynamicPricing: 0,
      gst: 70,
      tatkalCharge: 0,
      travelInsurance: 1,
      discount: 100,
      totalFare: 1446,
      refundableEstimate: 1365
    }
  }
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'NOTIF-1',
    title: 'Platform Assigned for Vande Bharat',
    message: 'Train 20902 Vande Bharat Express on 22 Aug will depart from Platform 1 at Ahmedabad Junction.',
    category: 'JOURNEY',
    timestamp: '10 minutes ago',
    read: false,
    priority: 'HIGH'
  },
  {
    id: 'NOTIF-2',
    title: 'PNR 4518293012 Status Upgraded',
    message: 'Your ticket moved from WL 18 to RAC 2. Estimated 94% confirmation probability before chart preparation.',
    category: 'BOOKINGS',
    timestamp: '2 hours ago',
    read: false,
    priority: 'HIGH'
  },
  {
    id: 'NOTIF-3',
    title: 'Instant Refund Credited: ₹2,660',
    message: 'Refund for cancelled ticket PNR 6619024810 has been settled to your bank account (Ref: RRN-901842).',
    category: 'REFUNDS',
    timestamp: 'Yesterday',
    read: true,
    priority: 'MEDIUM'
  },
  {
    id: 'NOTIF-4',
    title: 'Special Weekend Fare on Vande Bharat',
    message: 'Save 15% on Executive Class bookings between Ahmedabad and Mumbai for Saturday journeys.',
    category: 'OFFERS',
    timestamp: '2 days ago',
    read: true,
    priority: 'LOW'
  }
];

export const POPULAR_ROUTES = [
  { from: 'Ahmedabad (ADI)', to: 'Mumbai (MMCT)', count: '18 Daily Trains', time: '5h 25m', price: '₹675+' },
  { from: 'New Delhi (NDLS)', to: 'Mumbai (MMCT)', count: '14 Daily Trains', time: '15h 32m', price: '₹2,360+' },
  { from: 'Bengaluru (SBC)', to: 'Chennai (MAS)', count: '22 Daily Trains', time: '4h 15m', price: '₹480+' },
  { from: 'New Delhi (NDLS)', to: 'Varanasi (BSB)', count: '12 Daily Trains', time: '8h 00m', price: '₹1,150+' },
  { from: 'Mumbai (CSMT)', to: 'Goa (MAO)', count: '8 Daily Trains', time: '7h 45m', price: '₹920+' },
  { from: 'Jaipur (JP)', to: 'New Delhi (NDLS)', count: '16 Daily Trains', time: '3h 40m', price: '₹410+' }
];

export const ADMIN_KPIS = {
  bookingsToday: 48920,
  bookingsGrowth: '+12.4%',
  revenueToday: '₹6.82 Cr',
  revenueGrowth: '+18.1%',
  paymentSuccessRate: 99.42,
  activeFleetTrains: 1428,
  inventoryOccupancy: 94.6,
  cancellationRate: 4.8,
  refundPendingCount: 18,
  fraudAlertsCount: 3,
  aiQueriesHandled: 124500,
  aiAccuracy: 98.2
};

// Generate and populate seats for all coaches of all trains
MOCK_TRAINS.forEach((train) => {
  train.coaches.forEach((coach) => {
    const travelClass = coach.travelClass;
    const totalSeats = coach.totalBerths || (travelClass === '1A' ? 24 : travelClass === '2A' ? 48 : travelClass === 'CC' ? 78 : 64);
    const classInfo = train.classes?.find((c) => c.travelClass === travelClass) || train.classes?.[0] || { fare: 850 };
    const fare = classInfo.fare || 850;

    const berthTypes3A = ['LOWER', 'MIDDLE', 'UPPER', 'LOWER', 'MIDDLE', 'UPPER', 'SIDE_LOWER', 'SIDE_UPPER'];
    const berthTypesCC = ['WINDOW', 'AISLE', 'AISLE', 'WINDOW'];

    coach.seats = [];
    for (let i = 1; i <= totalSeats; i++) {
      let bType = 'LOWER';
      if (travelClass === 'CC' || travelClass === 'EC') {
        bType = berthTypesCC[(i - 1) % berthTypesCC.length];
      } else {
        bType = berthTypes3A[(i - 1) % berthTypes3A.length];
      }

      // 80% available, others booked
      const isAvailable = !(i % 7 === 0 || i % 11 === 0 || i % 13 === 0);

      coach.seats.push({
        seatNumber: i,
        coachId: coach.coachId,
        berthType: bType,
        isAvailable,
        fare,
        travelClass,
        isSeniorPreferred: bType === 'LOWER'
      });
    }
  });
});

