/**
 * Centralized Indian Rupee & Financial Currency Formatter
 * Complies with RBI, Indian Railways, and RailConnect locale standards.
 */

const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2
});

const INR_DECIMAL_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

/**
 * Formats a monetary amount into standard Indian currency notation (₹).
 * @param {number|string|null|undefined} amount - Numeric value in Rupees
 * @param {object} [options]
 * @param {boolean} [options.alwaysShowDecimals=false] - Force .00 display
 * @returns {string} e.g. "₹2,480" or "₹2,480.50"
 */
export function formatMoney(amount, options = {}) {
  if (amount === null || amount === undefined || isNaN(Number(amount))) {
    return '₹0';
  }

  const numeric = Number(amount);
  if (options.alwaysShowDecimals || (numeric % 1 !== 0)) {
    return INR_DECIMAL_FORMATTER.format(numeric);
  }

  return INR_FORMATTER.format(numeric);
}

/**
 * Converts minor currency units (paise) to major currency units (rupees).
 * @param {number} paise
 * @returns {number} rupees
 */
export function paiseToRupees(paise) {
  return Number(paise || 0) / 100;
}

/**
 * Converts rupees to minor currency units (paise).
 * @param {number} rupees
 * @returns {number} paise
 */
export function rupeesToPaise(rupees) {
  return Math.round(Number(rupees || 0) * 100);
}
