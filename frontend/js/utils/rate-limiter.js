/**
 * Rate Limiter Utility
 * Client-side rate limiting to prevent abuse
 */

import { SecurityConfig } from './security-config.js';

class RateLimiter {
  constructor() {
    this.attempts = new Map();
    this.storageKey = 'rate_limit_data';
    this.loadFromStorage();
  }

  /**
   * Load rate limit data from localStorage
   */
  loadFromStorage() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        const data = JSON.parse(stored);
        // Convert back to Map
        this.attempts = new Map(Object.entries(data));
        // Clean up expired entries
        this.cleanupExpired();
      }
    } catch (error) {
      console.error('Error loading rate limit data:', error);
      this.attempts = new Map();
    }
  }

  /**
   * Save rate limit data to localStorage
   */
  saveToStorage() {
    try {
      // Convert Map to object for JSON serialization
      const data = Object.fromEntries(this.attempts);
      localStorage.setItem(this.storageKey, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving rate limit data:', error);
    }
  }

  /**
   * Clean up expired entries
   */
  cleanupExpired() {
    const now = Date.now();
    let cleaned = false;

    for (const [key, data] of this.attempts.entries()) {
      if (now > data.resetTime) {
        this.attempts.delete(key);
        cleaned = true;
      }
    }

    if (cleaned) {
      this.saveToStorage();
    }
  }

  /**
   * Check if action is rate limited
   * @param {string} action - Action type (login, checkout, contact, etc.)
   * @param {string} identifier - Unique identifier (email, IP, etc.)
   * @returns {object} { allowed: boolean, remaining: number, resetTime: number }
   */
  check(action, identifier = 'default') {
    const key = `${action}:${identifier}`;
    const now = Date.now();

    const config = SecurityConfig.rateLimit;
    const maxRequests = config.maxRequests[action] || config.maxRequests.general;
    const windowMs = config.windowMs[action] || config.windowMs.general;

    let data = this.attempts.get(key);

    // Initialize or reset if expired
    if (!data || now > data.resetTime) {
      data = {
        count: 0,
        resetTime: now + windowMs,
      };
    }

    // Check if limit exceeded
    if (data.count >= maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: data.resetTime,
        resetIn: Math.ceil((data.resetTime - now) / 1000), // seconds
      };
    }

    return {
      allowed: true,
      remaining: maxRequests - data.count,
      resetTime: data.resetTime,
      resetIn: Math.ceil((data.resetTime - now) / 1000), // seconds
    };
  }

  /**
   * Record an attempt
   * @param {string} action - Action type
   * @param {string} identifier - Unique identifier
   * @returns {boolean} Whether attempt was recorded (not rate limited)
   */
  attempt(action, identifier = 'default') {
    const result = this.check(action, identifier);

    if (!result.allowed) {
      return false;
    }

    const key = `${action}:${identifier}`;
    const now = Date.now();
    const config = SecurityConfig.rateLimit;
    const windowMs = config.windowMs[action] || config.windowMs.general;

    let data = this.attempts.get(key);

    if (!data || now > data.resetTime) {
      data = {
        count: 1,
        resetTime: now + windowMs,
      };
    } else {
      data.count++;
    }

    this.attempts.set(key, data);
    this.saveToStorage();

    return true;
  }

  /**
   * Get time until rate limit resets
   * @param {string} action - Action type
   * @param {string} identifier - Unique identifier
   * @returns {number} Seconds until reset, or 0 if not rate limited
   */
  getTimeUntilReset(action, identifier = 'default') {
    const key = `${action}:${identifier}`;
    const data = this.attempts.get(key);

    if (!data) return 0;

    const now = Date.now();
    if (now > data.resetTime) return 0;

    return Math.ceil((data.resetTime - now) / 1000);
  }

  /**
   * Reset rate limit for a specific action
   * @param {string} action - Action type
   * @param {string} identifier - Unique identifier
   */
  reset(action, identifier = 'default') {
    const key = `${action}:${identifier}`;
    this.attempts.delete(key);
    this.saveToStorage();
  }

  /**
   * Clear all rate limit data
   */
  clearAll() {
    this.attempts.clear();
    localStorage.removeItem(this.storageKey);
  }
}

// Export singleton instance
export const rateLimiter = new RateLimiter();

export default rateLimiter;
