/**
 * Newsletter Subscription Module
 * Handles newsletter signup with GDPR compliance
 */

class Newsletter {
  constructor() {
    this.form = null;
    this.emailInput = null;
    this.consentCheckbox = null;
    this.submitButton = null;
    this.messageContainer = null;
  }

  // Initialize newsletter module
  async init() {
    this.setupFormElements();
    this.setupEventListeners();
  }

  // Setup form element references
  setupFormElements() {
    this.form = document.getElementById('newsletter-form');
    this.emailInput = document.getElementById('newsletter-email');
    this.consentCheckbox = document.getElementById('newsletter-consent');
    this.submitButton = document.querySelector('#newsletter-form button[type="submit"]');
    this.messageContainer = document.getElementById('newsletter-message');
  }

  // Setup event listeners
  setupEventListeners() {
    if (this.form) {
      this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    if (this.consentCheckbox) {
      this.consentCheckbox.addEventListener('change', () => this.toggleSubmitButton());
    }

    if (this.emailInput) {
      this.emailInput.addEventListener('input', () => this.clearMessage());
    }
  }

  // Toggle submit button based on consent
  toggleSubmitButton() {
    if (this.submitButton) {
      this.submitButton.disabled = !this.consentCheckbox.checked;
    }
  }

  // Handle form submission
  async handleSubmit(e) {
    e.preventDefault();

    const email = this.emailInput.value.trim();
    const consent = this.consentCheckbox.checked;

    // Validate
    if (!this.validateEmail(email)) {
      this.showMessage('Please enter a valid email address', 'error');
      return;
    }

    if (!consent) {
      this.showMessage('Please accept the privacy policy to subscribe', 'error');
      return;
    }

    // Disable submit button during request
    this.submitButton.disabled = true;
    this.submitButton.textContent = 'Subscribing...';

    try {
      const response = await fetch('http://localhost:3001/api/newsletter/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, consent }),
      });

      const data = await response.json();

      if (response.ok) {
        this.showMessage(
          data.message || 'Thank you for subscribing! Check your email for confirmation.',
          'success'
        );
        this.form.reset();
        this.toggleSubmitButton();
      } else {
        this.showMessage(data.message || 'Subscription failed. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Newsletter subscription error:', error);
      this.showMessage('Network error. Please check your connection and try again.', 'error');
    } finally {
      this.submitButton.disabled = false;
      this.submitButton.textContent = 'Subscribe';
    }
  }

  // Validate email format
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Show message to user
  showMessage(message, type = 'info') {
    if (!this.messageContainer) return;

    this.messageContainer.textContent = message;
    this.messageContainer.className = `newsletter-message newsletter-message--${type}`;
    this.messageContainer.style.display = 'block';

    // Auto-hide success messages after 5 seconds
    if (type === 'success') {
      setTimeout(() => {
        this.clearMessage();
      }, 5000);
    }
  }

  // Clear message
  clearMessage() {
    if (this.messageContainer) {
      this.messageContainer.textContent = '';
      this.messageContainer.style.display = 'none';
    }
  }
}

// Export singleton instance
export default new Newsletter();
