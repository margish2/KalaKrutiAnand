/**
 * Authentication Utility
 * Handles user authentication, password validation, and token management
 * Note: This is frontend validation only. Backend must verify everything!
 */

import { SecurityConfig } from './security-config.js';
import { Validator } from './validation.js';

export const Auth = {
  /**
   * Validate password strength
   * @param {string} password - Password to validate
   * @returns {object} { valid: boolean, errors: string[], strength: string }
   */
  validatePassword(password) {
    const errors = [];
    const config = SecurityConfig.password;

    if (!password || password.length < config.minLength) {
      errors.push(`Password must be at least ${config.minLength} characters long`);
    }

    if (password.length > config.maxLength) {
      errors.push(`Password must not exceed ${config.maxLength} characters`);
    }

    if (config.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (config.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (config.requireNumbers && !/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (config.requireSpecialChars) {
      const specialRegex = new RegExp(
        `[${config.specialChars.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')}]`
      );
      if (!specialRegex.test(password)) {
        errors.push('Password must contain at least one special character');
      }
    }

    // Calculate strength
    let strength = 'weak';
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    const strengthScore = [hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length;

    if (password.length >= 12 && strengthScore >= 4) {
      strength = 'strong';
    } else if (password.length >= 10 && strengthScore >= 3) {
      strength = 'medium';
    }

    return {
      valid: errors.length === 0,
      errors,
      strength,
      score: strengthScore,
    };
  },

  /**
   * Validate login credentials
   * @param {string} email - Email address
   * @param {string} password - Password
   * @returns {object} { valid: boolean, errors: object }
   */
  validateLogin(email, password) {
    const errors = {};

    if (!Validator.isValidEmail(email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!password) {
      errors.password = 'Password is required';
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors,
    };
  },

  /**
   * Validate registration data
   * @param {object} data - Registration data
   * @returns {object} { valid: boolean, errors: object }
   */
  validateRegistration(data) {
    const errors = {};

    // Name validation
    if (!data.name || data.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters long';
    }

    // Email validation
    if (!Validator.isValidEmail(data.email)) {
      errors.email = 'Please enter a valid email address';
    }

    // Password validation
    const passwordValidation = this.validatePassword(data.password);
    if (!passwordValidation.valid) {
      errors.password = passwordValidation.errors[0];
    }

    // Confirm password
    if (data.password !== data.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    // Terms acceptance
    if (!data.acceptTerms) {
      errors.acceptTerms = 'You must accept the terms and conditions';
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors,
    };
  },

  /**
   * Generate a secure random token (client-side only, for UI purposes)
   * Note: Real tokens should be generated on the backend!
   * @param {number} length - Token length
   * @returns {string} Random token
   */
  generateToken(length = 32) {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
  },

  /**
   * Store auth token securely (in memory, not localStorage for sensitive tokens)
   * @param {string} token - Authentication token
   */
  _authToken: null,
  _tokenExpiry: null,

  setToken(token, expiresIn = SecurityConfig.session.timeout) {
    this._authToken = token;
    this._tokenExpiry = Date.now() + expiresIn;

    // Store a flag in sessionStorage (not the token itself)
    sessionStorage.setItem('auth_active', 'true');
  },

  /**
   * Get auth token if valid
   * @returns {string|null} Token or null if expired
   */
  getToken() {
    if (!this._authToken || !this._tokenExpiry) {
      return null;
    }

    if (Date.now() > this._tokenExpiry) {
      this.clearToken();
      return null;
    }

    // Renew token if close to expiry
    const timeLeft = this._tokenExpiry - Date.now();
    if (timeLeft < SecurityConfig.session.renewThreshold) {
      // In real app, request new token from backend
      this._tokenExpiry = Date.now() + SecurityConfig.session.timeout;
    }

    return this._authToken;
  },

  /**
   * Clear auth token
   */
  clearToken() {
    this._authToken = null;
    this._tokenExpiry = null;
    sessionStorage.removeItem('auth_active');
  },

  /**
   * Check if user is authenticated
   * @returns {boolean} Whether user is authenticated
   */
  isAuthenticated() {
    return this.getToken() !== null;
  },

  /**
   * Hash password (for display purposes only - never send plain passwords!)
   * Real hashing must be done on backend with bcrypt/argon2
   * @param {string} password - Password to hash
   * @returns {Promise<string>} Hashed password
   */
  async hashPassword(password) {
    // This is just for demonstration - DO NOT use for real auth!
    // Real hashing must happen on backend
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((byte) => byte.toString(16).padStart(2, '0')).join('');
  },

  /**
   * Sanitize user data before sending to backend
   * @param {object} data - User data
   * @returns {object} Sanitized data
   */
  sanitizeUserData(data) {
    const sanitized = {};

    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'string') {
        // Remove any HTML tags and trim
        sanitized[key] = value.replace(/<[^>]*>/g, '').trim();
      } else {
        sanitized[key] = value;
      }
    }

    return sanitized;
  },

  /**
   * Check session timeout
   * @returns {boolean} Whether session is still valid
   */
  checkSessionTimeout() {
    if (!this._tokenExpiry) return false;

    const timeLeft = this._tokenExpiry - Date.now();
    if (timeLeft <= 0) {
      this.clearToken();
      return false;
    }

    return true;
  },

  /**
   * Get time remaining in session
   * @returns {number} Seconds remaining, or 0 if no session
   */
  getSessionTimeRemaining() {
    if (!this._tokenExpiry) return 0;

    const timeLeft = this._tokenExpiry - Date.now();
    return timeLeft > 0 ? Math.floor(timeLeft / 1000) : 0;
  },
};

export default Auth;
