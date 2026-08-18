export const TRAVEL_CLASSES = [
  { code: 'ALL', label: 'All Classes' },
  { code: '1A', label: 'AC First Class (1A)', desc: 'Executive luxury with lockable coupes' },
  { code: '2A', label: 'AC 2-Tier (2A)', desc: 'Spacious air-conditioned sleeper with curtains' },
  { code: '3A', label: 'AC 3-Tier (3A)', desc: 'Value air-conditioned sleeper comfort' },
  { code: '3E', label: 'AC 3-Tier Economy (3E)', desc: 'Modern high-density AC comfort' },
  { code: 'CC', label: 'AC Chair Car (CC)', desc: 'Comfortable seating for daytime travel' },
  { code: 'EC', label: 'Exec. Chair Car (EC)', desc: 'Premium executive seating & dining' },
  { code: 'SL', label: 'Sleeper Class (SL)', desc: 'Non-AC economical sleeper' },
  { code: '2S', label: 'Second Sitting (2S)', desc: 'Budget intercity daytime seating' }
];

export const TRAIN_CLASSES = {
  '1A': { name: 'AC First Class (1A)', desc: 'Coupe / Cabin luxury' },
  '2A': { name: 'AC 2-Tier (2A)', desc: '2-Tier Air-conditioned' },
  '3A': { name: 'AC 3-Tier (3A)', desc: '3-Tier Air-conditioned' },
  '3E': { name: 'AC 3 Economy (3E)', desc: 'High density AC sleeper' },
  'CC': { name: 'AC Chair Car (CC)', desc: 'Daytime AC seating' },
  'EC': { name: 'Exec Chair Car (EC)', desc: 'Executive luxury seating' },
  'SL': { name: 'Sleeper (SL)', desc: 'Non-AC economical sleeper' },
  '2S': { name: 'Second Sitting (2S)', desc: 'Budget day seating' }
};

export const QUOTA_TYPES = [
  { code: 'GN', label: 'General Quota (GN)' },
  { code: 'TQ', label: 'Tatkal Quota (TQ)' },
  { code: 'PT', label: 'Premium Tatkal (PT)' },
  { code: 'LD', label: 'Ladies Quota (LD)' },
  { code: 'SS', label: 'Senior Citizen / Lower Berth (SS)' },
  { code: 'HP', label: 'Divyang / Person with Disability (HP)' }
];

export const QUOTAS = {
  GN: { label: 'General Quota' },
  TQ: { label: 'Tatkal Quota' },
  PT: { label: 'Premium Tatkal' },
  LD: { label: 'Ladies Quota' },
  SS: { label: 'Senior Citizen' }
};

export const BERTH_TYPES = [
  { code: 'LOWER', label: 'Lower Berth (LB)' },
  { code: 'MIDDLE', label: 'Middle Berth (MB)' },
  { code: 'UPPER', label: 'Upper Berth (UB)' },
  { code: 'SIDE_LOWER', label: 'Side Lower (SL)' },
  { code: 'SIDE_UPPER', label: 'Side Upper (SU)' },
  { code: 'WINDOW', label: 'Window Seat (W)' },
  { code: 'AISLE', label: 'Aisle Seat (A)' },
  { code: 'NO_PREFERENCE', label: 'No Preference' }
];

export const BERTH_PREFERENCES = {
  NO_PREFERENCE: { label: 'No Preference' },
  LOWER: { label: 'Lower Berth' },
  MIDDLE: { label: 'Middle Berth' },
  UPPER: { label: 'Upper Berth' },
  SIDE_LOWER: { label: 'Side Lower' },
  SIDE_UPPER: { label: 'Side Upper' },
  WINDOW: { label: 'Window Seat (Chair Car)' },
  AISLE: { label: 'Aisle Seat (Chair Car)' }
};

export const FOOD_PREFERENCES = {
  VEG: { label: 'Vegetarian Meal' },
  NON_VEG: { label: 'Non-Vegetarian Meal' },
  JAIN: { label: 'Jain Meal (No Onion/Garlic)' },
  NO_FOOD: { label: 'Opt Out (No Food)' }
};

export const TRAIN_TYPES = {
  VANDE_BHARAT: { label: 'Vande Bharat Express', color: '#2563EB' },
  RAJDHANI: { label: 'Rajdhani Express', color: '#D97706' },
  SHATABDI: { label: 'Shatabdi Express', color: '#059669' },
  TEJAS: { label: 'Tejas Express', color: '#0284C7' },
  SUPERFAST: { label: 'Superfast Express', color: '#475569' },
  EXPRESS: { label: 'Mail / Express', color: '#64748B' }
};

export const BOOKING_STEPS = {
  SEARCH: 'SEARCH',
  TRAIN_SELECTED: 'TRAIN_SELECTED',
  SEAT_SELECTION: 'SEAT_SELECTION',
  PASSENGER_DETAILS: 'PASSENGER_DETAILS',
  FARE_REVIEW: 'FARE_REVIEW',
  PAYMENT: 'PAYMENT',
  PAYMENT_PROCESSING: 'PAYMENT_PROCESSING',
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  CONFIRMED: 'CONFIRMED'
};
