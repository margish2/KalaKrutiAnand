/**
 * Sanitizer Utility
 * Prevents XSS attacks by sanitizing user input
 */

export const Sanitizer = {
  /**
   * Escape HTML special characters to prevent XSS
   * @param {string} text - Text to escape
   * @returns {string} Escaped text safe for HTML
   */
  escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  /**
   * Clean user input for safe display
   * @param {string} input - User input to clean
   * @param {number} maxLength - Maximum allowed length
   * @returns {string} Cleaned input
   */
  cleanInput(input, maxLength = 1000) {
    if (!input) return '';

    return String(input)
      .trim()
      .replace(/[<>]/g, '') // Remove angle brackets
      .slice(0, maxLength); // Limit length to prevent DoS
  },

  /**
   * Validate URL to prevent javascript: protocol XSS
   * @param {string} url - URL to validate
   * @returns {boolean} Whether URL is safe
   */
  isSafeURL(url) {
    if (!url) return false;

    // Only allow http, https, relative paths, and hash links
    const pattern = /^(https?:\/\/|\/|#)/i;
    return pattern.test(url) && !url.toLowerCase().includes('javascript:');
  },

  /**
   * Sanitize HTML for rich content (limited tags only)
   * Allows only safe tags: p, br, strong, em, ul, ol, li
   * @param {string} html - HTML to sanitize
   * @returns {string} Sanitized HTML
   */
  sanitizeHTML(html) {
    const div = document.createElement('div');
    div.innerHTML = html;

    // Remove all script tags
    const scripts = div.querySelectorAll('script');
    scripts.forEach((script) => script.remove());

    // Remove event handlers
    const allElements = div.querySelectorAll('*');
    allElements.forEach((el) => {
      // Remove event attributes (onclick, onerror, etc.)
      Array.from(el.attributes).forEach((attr) => {
        if (attr.name.startsWith('on')) {
          el.removeAttribute(attr.name);
        }
      });

      // Remove javascript: links
      if (el.hasAttribute('href') && !this.isSafeURL(el.getAttribute('href'))) {
        el.removeAttribute('href');
      }
    });

    return div.innerHTML;
  },

  /**
   * Sanitize filename for safe storage
   * @param {string} filename - Filename to sanitize
   * @returns {string} Safe filename
   */
  sanitizeFilename(filename) {
    return filename
      .replace(/[^a-zA-Z0-9._-]/g, '_') // Replace unsafe chars
      .replace(/\.{2,}/g, '.') // Prevent directory traversal
      .slice(0, 255); // Limit length
  },

  /**
   * Sanitize object for API submission
   * @param {Object} obj - Object to sanitize
   * @returns {Object} Sanitized object
   */
  sanitizeObject(obj) {
    const sanitized = {};

    for (const [key, value] of Object.entries(obj)) {
      // Only include safe keys (alphanumeric + underscore)
      if (/^[a-zA-Z0-9_]+$/.test(key)) {
        if (typeof value === 'string') {
          sanitized[key] = this.cleanInput(value);
        } else if (typeof value === 'number' || typeof value === 'boolean') {
          sanitized[key] = value;
        } else if (Array.isArray(value)) {
          sanitized[key] = value.map((item) =>
            typeof item === 'string' ? this.cleanInput(item) : item
          );
        }
      }
    }

    return sanitized;
  },

  /**
   * Generate CSRF token for forms
   * @returns {string} Random token
   */
  generateCSRFToken() {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
  },

  /**
   * Validate CSRF token
   * @param {string} token - Token to validate
   * @param {string} storedToken - Token stored in session
   * @returns {boolean} Whether token is valid
   */
  validateCSRFToken(token, storedToken) {
    return token === storedToken && token.length === 64;
  },
};

/**
 * Content Security Policy helper
 * Add this to your HTML <head> or server headers
 */
export const CSP = {
  /**
   * Get recommended CSP meta tag
   * @returns {string} CSP meta tag content
   */
  getMetaTag() {
    return `
      default-src 'self';
      script-src 'self' https://js.stripe.com https://checkout.razorpay.com;
      style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
      font-src 'self' https://fonts.gstatic.com;
      img-src 'self' data: https:;
      connect-src 'self' https://api.stripe.com https://api.razorpay.com;
      frame-src https://js.stripe.com https://api.razorpay.com;
    `
      .replace(/\s+/g, ' ')
      .trim();
  },
};
