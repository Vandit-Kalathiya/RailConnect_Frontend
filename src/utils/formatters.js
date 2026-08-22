/**
 * Formatting Utilities for RailConnect
 */

export const formatters = {
  /**
   * Format currency in INR
   * @param {number} amount
   * @returns {string} e.g. "₹2,450"
   */
  currency(amount) {
    if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  },

  /**
   * Format Date to standard human readable string (e.g. "01 Sep 2026")
   * @param {string|Date} date
   * @returns {string}
   */
  date(date) {
    if (!date) return '';
    try {
      const d = new Date(date);
      return d.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return String(date);
    }
  },

  /**
   * Format 24-hour time "16:55:00" to "16:55" or "04:55 PM"
   * @param {string} timeStr
   * @returns {string}
   */
  time(timeStr) {
    if (!timeStr) return '';
    const parts = timeStr.split(':');
    if (parts.length >= 2) {
      return `${parts[0]}:${parts[1]}`;
    }
    return timeStr;
  },

  /**
   * Format 10-digit PNR with space in middle: "4820 193 850" or "482-019-3850"
   * @param {string} pnr
   * @returns {string}
   */
  pnr(pnr) {
    if (!pnr) return '';
    const clean = pnr.replace(/\D/g, '');
    if (clean.length === 10) {
      return `${clean.slice(0, 3)}-${clean.slice(3, 6)}-${clean.slice(6)}`;
    }
    return pnr;
  },

  /**
   * Format Duration minutes to "15h 40m"
   * @param {number} minutes
   * @returns {string}
   */
  duration(minutes) {
    if (!minutes || isNaN(minutes)) return '0m';
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hrs === 0) return `${mins}m`;
    return `${hrs}h ${mins > 0 ? `${mins}m` : ''}`.trim();
  }
};

export default formatters;
