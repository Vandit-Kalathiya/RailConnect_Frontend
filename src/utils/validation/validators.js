/**
 * Industry-Standard Validation Helpers
 * Matches backend validation constraints defined in API_INTEGRATION_GUIDE.md
 */

export const VALIDATION_PATTERNS = {
  EMAIL: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  PHONE: /^\+?[1-9]\d{1,14}$/,
  PASSENGER_NAME: /^[a-zA-Z\s.']{2,100}$/,
  PNR: /^\d{10}$/
};

export const validators = {
  /**
   * Validate Email Address
   * @param {string} email
   * @returns {{ isValid: boolean, error?: string }}
   */
  validateEmail(email) {
    if (!email || !email.trim()) {
      return { isValid: false, error: 'Email address is required.' };
    }
    if (!VALIDATION_PATTERNS.EMAIL.test(email.trim())) {
      return { isValid: false, error: 'Please enter a valid email address.' };
    }
    return { isValid: true };
  },

  /**
   * Validate Password Strength
   * @param {string} password
   * @returns {{ isValid: boolean, error?: string }}
   */
  validatePassword(password) {
    if (!password) {
      return { isValid: false, error: 'Password is required.' };
    }
    if (password.length < 8) {
      return { isValid: false, error: 'Password must be at least 8 characters long.' };
    }
    if (!VALIDATION_PATTERNS.PASSWORD.test(password)) {
      return {
        isValid: false,
        error: 'Password must contain at least 1 uppercase letter, 1 number, and 1 special symbol.'
      };
    }
    return { isValid: true };
  },

  /**
   * Validate E.164 Phone Number
   * @param {string} phone
   * @returns {{ isValid: boolean, error?: string }}
   */
  validatePhone(phone) {
    if (!phone) return { isValid: true }; // optional in some forms
    const cleaned = phone.replace(/[\s-]/g, '');
    if (!VALIDATION_PATTERNS.PHONE.test(cleaned)) {
      return {
        isValid: false,
        error: 'Phone must be a valid number with country code (e.g. +919876543210).'
      };
    }
    return { isValid: true };
  },

  /**
   * Validate Passenger Name
   * @param {string} name
   * @returns {{ isValid: boolean, error?: string }}
   */
  validatePassengerName(name) {
    if (!name || !name.trim()) {
      return { isValid: false, error: 'Passenger name is required.' };
    }
    if (!VALIDATION_PATTERNS.PASSENGER_NAME.test(name.trim())) {
      return {
        isValid: false,
        error: 'Passenger full name must be between 2 and 100 characters and contain letters only.'
      };
    }
    return { isValid: true };
  },

  /**
   * Validate Passenger Age
   * @param {number|string} age
   * @returns {{ isValid: boolean, error?: string }}
   */
  validatePassengerAge(age) {
    const numAge = parseInt(age, 10);
    if (isNaN(numAge) || numAge < 1 || numAge > 120) {
      return { isValid: false, error: 'Age must be an integer between 1 and 120.' };
    }
    return { isValid: true };
  },

  /**
   * Validate Travel Date (cannot be in past)
   * @param {string|Date} date
   * @returns {{ isValid: boolean, error?: string }}
   */
  validateTravelDate(date) {
    if (!date) {
      return { isValid: false, error: 'Travel date is required.' };
    }
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(selectedDate.getTime())) {
      return { isValid: false, error: 'Invalid date format.' };
    }
    if (selectedDate < today) {
      return { isValid: false, error: 'Travel date cannot be in the past.' };
    }
    return { isValid: true };
  },

  /**
   * Validate Passenger List Count
   * @param {Array} passengers
   * @param {'GENERAL'|'TATKAL'|'PREMIUM_TATKAL'} quota
   * @returns {{ isValid: boolean, error?: string }}
   */
  validatePassengerList(passengers = [], quota = 'GENERAL') {
    if (!Array.isArray(passengers) || passengers.length === 0) {
      return { isValid: false, error: 'At least one passenger is required.' };
    }
    const maxLimit = quota === 'TATKAL' || quota === 'PREMIUM_TATKAL' ? 4 : 6;
    if (passengers.length > maxLimit) {
      return {
        isValid: false,
        error: `A booking in ${quota} quota can have at most ${maxLimit} passengers.`
      };
    }
    return { isValid: true };
  },

  /**
   * Validate Review Rating
   * @param {number} rating
   * @returns {{ isValid: boolean, error?: string }}
   */
  validateRating(rating) {
    const num = Number(rating);
    if (!Number.isInteger(num) || num < 1 || num > 5) {
      return { isValid: false, error: 'Rating must be an integer between 1 and 5 stars.' };
    }
    return { isValid: true };
  },

  /**
   * Validate 10-digit PNR format
   * @param {string} pnr
   * @returns {{ isValid: boolean, error?: string }}
   */
  validatePNR(pnr) {
    if (!pnr) {
      return { isValid: false, error: 'PNR number is required.' };
    }
    const cleaned = pnr.replace(/[\s-]/g, '');
    if (!VALIDATION_PATTERNS.PNR.test(cleaned)) {
      return { isValid: false, error: 'PNR must be a 10-digit numeric code.' };
    }
    return { isValid: true };
  }
};

/**
 * Check whether a train has already departed for a given travel date.
 * Compares the train's scheduled departure time ("HH:mm" or "HH:mm:ss")
 * against the **current local time** (Indian Railways operates on IST).
 *
 * @param {string|null} departureTime  - "HH:mm" or "HH:mm:ss" string from the API / mock
 * @param {string|Date|null} travelDate - ISO date string or Date object for the journey date
 * @param {number} [bufferMinutes=0]    - extra grace buffer so trains departing within N minutes are also flagged
 * @returns {boolean} true if the train has already departed or is within the buffer window
 */
export function isTrainDeparted(departureTime, travelDate, bufferMinutes = 0) {
  if (!departureTime) return false;

  try {
    // Normalise travel date to a YYYY-MM-DD string
    const travelDateStr = travelDate instanceof Date
      ? travelDate.toISOString().split('T')[0]
      : (typeof travelDate === 'string' ? travelDate.split('T')[0] : null);

    const todayStr = new Date().toISOString().split('T')[0];

    // Only same-day trains can be "already departed"
    if (travelDateStr && travelDateStr !== todayStr) {
      // Past dates are always "departed" (booking should have been rejected earlier anyway)
      if (travelDateStr < todayStr) return true;
      return false;
    }

    // Parse departure time - accept "HH:mm" or "HH:mm:ss"
    const timeParts = departureTime.trim().split(':');
    if (timeParts.length < 2) return false;
    const depHour = parseInt(timeParts[0], 10);
    const depMin = parseInt(timeParts[1], 10);
    if (isNaN(depHour) || isNaN(depMin)) return false;

    const now = new Date();
    const depTotalMinutes = depHour * 60 + depMin;
    const nowTotalMinutes = now.getHours() * 60 + now.getMinutes();

    return (depTotalMinutes + bufferMinutes) <= nowTotalMinutes;
  } catch {
    return false;
  }
}

/**
 * Get how many minutes remain until a train's departure.
 * Returns null if the date is not today or times are unparseable.
 * Returns 0 (or negative clamped to 0) if already departed.
 *
 * @param {string|null} departureTime - "HH:mm" or "HH:mm:ss"
 * @param {string|null} travelDate   - ISO date string
 * @returns {number|null}
 */
export function getMinutesUntilDeparture(departureTime, travelDate) {
  if (!departureTime) return null;
  try {
    const travelDateStr = travelDate instanceof Date
      ? travelDate.toISOString().split('T')[0]
      : (typeof travelDate === 'string' ? travelDate.split('T')[0] : null);
    const todayStr = new Date().toISOString().split('T')[0];
    if (travelDateStr && travelDateStr !== todayStr) return null;

    const timeParts = departureTime.trim().split(':');
    if (timeParts.length < 2) return null;
    const depHour = parseInt(timeParts[0], 10);
    const depMin = parseInt(timeParts[1], 10);
    if (isNaN(depHour) || isNaN(depMin)) return null;

    const now = new Date();
    const depTotalMinutes = depHour * 60 + depMin;
    const nowTotalMinutes = now.getHours() * 60 + now.getMinutes();
    return Math.max(0, depTotalMinutes - nowTotalMinutes);
  } catch {
    return null;
  }
}

/**
 * Check if a train's journey/departure date is strictly in the past (yesterday or older).
 * @param {string|Date|null} travelDate
 * @returns {boolean}
 */
export function isDepartedPastDay(travelDate) {
  if (!travelDate) return false;
  try {
    const travelDateStr = travelDate instanceof Date
      ? travelDate.toISOString().split('T')[0]
      : (typeof travelDate === 'string' ? travelDate.split('T')[0] : null);
    const todayStr = new Date().toISOString().split('T')[0];
    return Boolean(travelDateStr && travelDateStr < todayStr);
  } catch {
    return false;
  }
}

/**
 * Check if a train has departed today (same day departure where current time >= depTime).
 * @param {string|null} departureTime
 * @param {string|Date|null} travelDate
 * @returns {boolean}
 */
export function isDepartedToday(departureTime, travelDate) {
  if (!departureTime) return false;
  try {
    const travelDateStr = travelDate instanceof Date
      ? travelDate.toISOString().split('T')[0]
      : (typeof travelDate === 'string' ? travelDate.split('T')[0] : null);
    const todayStr = new Date().toISOString().split('T')[0];
    if (travelDateStr && travelDateStr !== todayStr) return false;
    return isTrainDeparted(departureTime, todayStr);
  } catch {
    return false;
  }
}

export default validators;
