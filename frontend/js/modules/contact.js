/**
 * Contact Module
 * Handles contact form submission with validation and rate limiting
 */

import { Validator } from '../utils/validation.js';
import { Sanitizer } from '../utils/sanitizer.js';
import { Notify } from '../utils/notify.js';
import { rateLimiter } from '../utils/rate-limiter.js';
import { SecurityConfig } from '../utils/security-config.js';
import { notificationService } from '../services/notification-service.js';

export const Contact = {
  /**
   * Initialize contact form
   */
  init() {
    console.log('📧 Contact module initializing...');

    const form = document.getElementById('contact-form');
    if (form) {
      form.addEventListener('submit', (e) => this.handleSubmit(e));

      // Add real-time validation
      const inputs = form.querySelectorAll('input, textarea');
      inputs.forEach((input) => {
        input.addEventListener('blur', () => this.validateField(input));
      });
    }

    console.log('✅ Contact module initialized');
  },

  /**
   * Handle form submission
   * @param {Event} e - Submit event
   */
  async handleSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const formData = new FormData(form);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone') || '',
      subject: formData.get('subject') || '',
      message: formData.get('message'),
    };

    // Validate form
    const validation = this.validateForm(data);
    if (!validation.valid) {
      this.showErrors(validation.errors);
      return;
    }

    // Check rate limiting
    const email = data.email.toLowerCase();
    if (!rateLimiter.attempt('contact', email)) {
      const resetTime = rateLimiter.getTimeUntilReset('contact', email);
      Notify.error(
        `Too many contact submissions. Please try again in ${Math.ceil(resetTime / 60)} minutes.`
      );
      return;
    }

    // Sanitize data
    const sanitizedData = Sanitizer.sanitizeObject(data);

    // Submit form
    try {
      await this.submitForm(sanitizedData);

      // Send notifications
      await notificationService.notifyContactFormSubmission(sanitizedData);

      Notify.success('Message sent successfully! We will get back to you soon.');
      form.reset();
      this.clearErrors();
    } catch (error) {
      console.error('Contact form error:', error);
      Notify.error('Failed to send message. Please try again or email us directly.');
    }
  },

  /**
   * Submit contact form
   * @param {Object} formData - Sanitized contact form data
   */
  async submitForm(formData) {
    // TODO: Replace with actual backend API call
    console.log('Submitting contact form:', formData);

    // Simulate API call
    return new Promise((resolve) => {
      setTimeout(() => {
        // In production, send to backend:
        // const response = await fetch('/api/contact', {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify(formData),
        // });
        resolve({ success: true });
      }, 1000);
    });
  },

  /**
   * Validate contact form
   * @param {Object} formData - Form data to validate
   * @returns {Object} Validation result with errors object
   */
  validateForm(formData) {
    const errors = {};
    const config = SecurityConfig.validation.maxInputLength;

    // Validate name
    if (!formData.name || formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters long';
    } else if (formData.name.length > config.name) {
      errors.name = `Name must not exceed ${config.name} characters`;
    }

    // Validate email
    if (!Validator.isEmail(formData.email)) {
      errors.email = 'Please enter a valid email address';
    } else if (formData.email.length > config.email) {
      errors.email = `Email must not exceed ${config.email} characters`;
    }

    // Validate phone (optional)
    if (formData.phone && !Validator.isPhone(formData.phone)) {
      errors.phone = 'Please enter a valid phone number';
    }

    // Validate message
    if (!formData.message || formData.message.trim().length < 10) {
      errors.message = 'Message must be at least 10 characters long';
    } else if (formData.message.length > config.message) {
      errors.message = `Message must not exceed ${config.message} characters`;
    }

    // Check for suspicious content
    if (this.containsSuspiciousContent(formData.message)) {
      errors.message = 'Message contains invalid content';
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors,
    };
  },

  /**
   * Validate individual field
   * @param {HTMLElement} field - Form field to validate
   */
  validateField(field) {
    const data = {
      name: '',
      email: '',
      phone: '',
      message: '',
      [field.name]: field.value,
    };

    const validation = this.validateForm(data);
    const error = validation.errors[field.name];

    this.showFieldError(field, error);
  },

  /**
   * Show field error
   * @param {HTMLElement} field - Form field
   * @param {string} error - Error message
   */
  showFieldError(field, error) {
    const errorElement = field.parentElement.querySelector('.field-error');

    if (error) {
      if (errorElement) {
        errorElement.textContent = error;
        errorElement.style.display = 'block';
      }
      field.classList.add('error');
      field.setAttribute('aria-invalid', 'true');
    } else {
      if (errorElement) {
        errorElement.style.display = 'none';
      }
      field.classList.remove('error');
      field.removeAttribute('aria-invalid');
    }
  },

  /**
   * Show all form errors
   * @param {Object} errors - Errors object
   */
  showErrors(errors) {
    Object.entries(errors).forEach(([fieldName, errorMessage]) => {
      const field = document.querySelector(`[name="${fieldName}"]`);
      if (field) {
        this.showFieldError(field, errorMessage);
      }
    });

    Notify.error('Please correct the errors in the form');
  },

  /**
   * Clear all errors
   */
  clearErrors() {
    const errorElements = document.querySelectorAll('.field-error');
    errorElements.forEach((el) => {
      el.style.display = 'none';
    });

    const fields = document.querySelectorAll('.error');
    fields.forEach((field) => {
      field.classList.remove('error');
      field.removeAttribute('aria-invalid');
    });
  },

  /**
   * Check for suspicious content (spam detection)
   * @param {string} text - Text to check
   * @returns {boolean} Whether content is suspicious
   */
  containsSuspiciousContent(text) {
    const suspiciousPatterns = [
      /<script/i,
      /javascript:/i,
      /onclick=/i,
      /onerror=/i,
      /<iframe/i,
      /viagra/i,
      /cialis/i,
      /casino/i,
      /\b(?:https?:\/\/){3,}/i, // Multiple URLs
    ];

    return suspiciousPatterns.some((pattern) => pattern.test(text));
  },
};
