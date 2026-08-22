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

export default validators;
