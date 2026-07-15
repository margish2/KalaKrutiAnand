/**
 * Formatter Utility
 * Provides formatting functions for display
 */

export const Formatter = {
  /**
   * Format currency
   * @param {number} amount - Amount to format
   * @param {string} currency - Currency code (USD, INR, etc.)
   * @returns {string} Formatted currency string
   */
  currency(amount, currency = 'USD') {
    const formats = {
      USD: { symbol: '$', position: 'before' },
      INR: { symbol: '₹', position: 'before' },
      GBP: { symbol: '£', position: 'before' },
      EUR: { symbol: '€', position: 'before' },
    };

    const format = formats[currency] || formats.USD;
    const formatted = Number(amount || 0).toFixed(2);

    return format.position === 'before'
      ? `${format.symbol}${formatted}`
      : `${formatted}${format.symbol}`;
  },

  /**
   * Format date
   * @param {Date|string} date - Date to format
   * @param {string} format - Format type ('short', 'long', 'time')
   * @returns {string} Formatted date string
   */
  date(date, format = 'short') {
    const d = new Date(date);

    if (isNaN(d.getTime())) {
      return 'Invalid Date';
    }

    const options = {
      short: { year: 'numeric', month: '2-digit', day: '2-digit' },
      long: { year: 'numeric', month: 'long', day: 'numeric' },
      time: { hour: '2-digit', minute: '2-digit' },
    };

    return d.toLocaleDateString('en-US', options[format] || options.short);
  },

  /**
   * Format phone number
   * @param {string} phone - Phone number to format
   * @returns {string} Formatted phone number
   */
  phone(phone) {
    const cleaned = phone.replace(/\D/g, '');

    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }

    return phone;
  },

  /**
   * Truncate text
   * @param {string} text - Text to truncate
   * @param {number} length - Maximum length
   * @returns {string} Truncated text
   */
  truncate(text, length = 100) {
    if (text.length <= length) {
      return text;
    }
    return text.slice(0, length) + '...';
  },

  /**
   * Format file size
   * @param {number} bytes - File size in bytes
   * @returns {string} Formatted size string
   */
  fileSize(bytes) {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';

    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + ' ' + sizes[i];
  },

  /**
   * Capitalize first letter
   * @param {string} text - Text to capitalize
   * @returns {string} Capitalized text
   */
  capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  },

  /**
   * Format rating stars
   * @param {number} rating - Rating value (0-5)
   * @returns {string} Star emoji string
   */
  stars(rating) {
    const fullStar = '⭐';
    const emptyStar = '☆';
    const stars = Math.round(rating);
    return fullStar.repeat(stars) + emptyStar.repeat(5 - stars);
  },

  /**
   * Format order/product ID
   * @param {string} id - Raw ID
   * @returns {string} Formatted ID
   */
  orderId(id) {
    return `#${id.toUpperCase()}`;
  },

  /**
   * Format date for display
   * @param {string} dateString - ISO date string
   * @returns {string} Formatted date
   */
  formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  },

  /**
   * Format date and time
   * @param {string} dateString - ISO date string
   * @returns {string} Formatted date and time
   */
  formatDateTime(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  },

  /**
   * Format price
   * @param {number} price - Price value
   * @returns {string} Formatted price
   */
  formatPrice(price) {
    return price.toLocaleString('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  },
};
