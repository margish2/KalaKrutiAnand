/**
 * Validation Utility
 * Provides form validation functions
 */

export const Validator = {
  /**
   * Validate email format
   * @param {string} email - Email to validate
   * @returns {boolean} Validation result
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Validate phone number
   * @param {string} phone - Phone number to validate
   * @returns {boolean} Validation result
   */
  isValidPhone(phone) {
    const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
    return phoneRegex.test(phone);
  },

  /**
   * Validate required field
   * @param {*} value - Value to check
   * @returns {boolean} Whether value exists
   */
  isRequired(value) {
    if (typeof value === 'string') {
      return value.trim().length > 0;
    }
    return value !== null && value !== undefined;
  },

  /**
   * Validate minimum length
   * @param {string} value - String to validate
   * @param {number} minLength - Minimum length
   * @returns {boolean} Validation result
   */
  minLength(value, minLength) {
    return value.length >= minLength;
  },

  /**
   * Validate maximum length
   * @param {string} value - String to validate
   * @param {number} maxLength - Maximum length
   * @returns {boolean} Validation result
   */
  maxLength(value, maxLength) {
    return value.length <= maxLength;
  },

  /**
   * Validate number range
   * @param {number} value - Number to validate
   * @param {number} min - Minimum value
   * @param {number} max - Maximum value
   * @returns {boolean} Validation result
   */
  inRange(value, min, max) {
    const num = parseFloat(value);
    return !isNaN(num) && num >= min && num <= max;
  },

  /**
   * Validate password strength
   * @param {string} password - Password to validate
   * @returns {Object} Validation result with strength level
   */
  validatePassword(password) {
    const result = {
      valid: false,
      strength: 'weak',
      errors: []
    };

    if (password.length < 8) {
      result.errors.push('Password must be at least 8 characters');
    }
    if (!/[A-Z]/.test(password)) {
      result.errors.push('Password must contain uppercase letter');
    }
    if (!/[a-z]/.test(password)) {
      result.errors.push('Password must contain lowercase letter');
    }
    if (!/[0-9]/.test(password)) {
      result.errors.push('Password must contain a number');
    }

    if (result.errors.length === 0) {
      result.valid = true;
      result.strength = password.length >= 12 ? 'strong' : 'medium';
    }

    return result;
  },

  /**
   * Validate ZIP/postal code
   * @param {string} zip - ZIP code to validate
   * @returns {boolean} Validation result
   */
  isValidZip(zip) {
    // Supports US, Canadian, and Indian postal codes
    const usZip = /^\d{5}(-\d{4})?$/;
    const caZip = /^[A-Z]\d[A-Z]\s?\d[A-Z]\d$/i;
    const inZip = /^\d{6}$/;
    
    return usZip.test(zip) || caZip.test(zip) || inZip.test(zip);
  },

  /**
   * Validate credit card number (basic Luhn algorithm)
   * @param {string} cardNumber - Card number to validate
   * @returns {boolean} Validation result
   */
  isValidCardNumber(cardNumber) {
    const cleaned = cardNumber.replace(/\s/g, '');
    
    if (!/^\d{13,19}$/.test(cleaned)) {
      return false;
    }

    // Luhn algorithm
    let sum = 0;
    let isEven = false;

    for (let i = cleaned.length - 1; i >= 0; i--) {
      let digit = parseInt(cleaned[i]);

      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }

      sum += digit;
      isEven = !isEven;
    }

    return sum % 10 === 0;
  }
};
