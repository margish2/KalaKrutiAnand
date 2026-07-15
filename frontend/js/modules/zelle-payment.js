/**
 * Zelle Payment Module
 * Handles Zelle payment screenshot upload and verification
 */

import { API } from '../utils/api.js';

export const ZellePayment = {
  orderId: null,
  uploadedScreenshot: null,

  /**
   * Initialize Zelle payment UI
   * @param {string} orderId - Order ID
   * @param {number} amount - Payment amount
   */
  init(orderId, amount) {
    this.orderId = orderId;
    this.renderPaymentUI(amount);
    this.attachEventListeners();
  },

  /**
   * Render Zelle payment UI
   */
  renderPaymentUI(amount) {
    const container = document.getElementById('payment-container');
    if (!container) return;

    container.innerHTML = `
      <div class="zelle-payment-section">
        <h3>Zelle Payment Instructions</h3>
        
        <div class="payment-instructions">
          <div class="instruction-card">
            <h4>Step 1: Send Payment via Zelle</h4>
            <p>Send <strong>$${amount.toFixed(2)}</strong> to:</p>
            <div class="zelle-details">
              <p><strong>Email:</strong> payments@kalakrutianand.com</p>
              <p><strong>Phone:</strong> +1 (555) 123-4567</p>
              <p><strong>Name:</strong> KalaKruti Anand</p>
            </div>
          </div>

          <div class="instruction-card">
            <h4>Step 2: Upload Payment Screenshot</h4>
            <p>After completing the Zelle transfer, please upload a screenshot of the transaction confirmation.</p>
            
            <div class="screenshot-upload">
              <input 
                type="file" 
                id="payment-screenshot" 
                accept="image/*"
                class="file-input"
              />
              <label for="payment-screenshot" class="file-label">
                <i class="fas fa-cloud-upload-alt"></i>
                Choose Screenshot
              </label>
              <div id="file-preview" class="file-preview"></div>
            </div>

            <button id="submit-screenshot-btn" class="btn-primary" disabled>
              Submit Payment Proof
            </button>
          </div>

          <div class="instruction-card">
            <h4>Step 3: Wait for Verification</h4>
            <p>Our team will verify your payment within 24-48 hours and send you a confirmation email.</p>
          </div>
        </div>

        <div class="other-payment-methods">
          <h4>Other Payment Methods</h4>
          <div class="payment-method-grid">
            <div class="payment-method disabled">
              <i class="fab fa-cc-visa"></i>
              <span>Credit Card</span>
              <small>Coming Soon</small>
            </div>
            <div class="payment-method disabled">
              <i class="fab fa-cc-mastercard"></i>
              <span>Debit Card</span>
              <small>Coming Soon</small>
            </div>
            <div class="payment-method disabled">
              <i class="fab fa-cc-amex"></i>
              <span>Amex</span>
              <small>Coming Soon</small>
            </div>
            <div class="payment-method disabled">
              <i class="fab fa-cc-discover"></i>
              <span>Discover</span>
              <small>Coming Soon</small>
            </div>
          </div>
          <p class="support-text">
            For other payment options, please contact 
            <a href="mailto:support@kalakrutianand.com">KalaKruti Anand Customer Support</a>
          </p>
        </div>
      </div>
    `;
  },

  /**
   * Attach event listeners
   */
  attachEventListeners() {
    const fileInput = document.getElementById('payment-screenshot');
    const submitBtn = document.getElementById('submit-screenshot-btn');

    if (fileInput) {
      fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
    }

    if (submitBtn) {
      submitBtn.addEventListener('click', () => this.submitPaymentProof());
    }
  },

  /**
   * Handle file selection
   */
  handleFileSelect(event) {
    const file = event.target.files[0];
    const preview = document.getElementById('file-preview');
    const submitBtn = document.getElementById('submit-screenshot-btn');

    if (!file) {
      preview.innerHTML = '';
      submitBtn.disabled = true;
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      event.target.value = '';
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      event.target.value = '';
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => {
      preview.innerHTML = `
        <img src="${e.target.result}" alt="Payment Screenshot" />
        <p>${file.name} (${(file.size / 1024).toFixed(1)} KB)</p>
      `;
      this.uploadedScreenshot = file;
      submitBtn.disabled = false;
    };
    reader.readAsDataURL(file);
  },

  /**
   * Submit payment proof to server
   */
  async submitPaymentProof() {
    if (!this.uploadedScreenshot) {
      alert('Please select a screenshot first');
      return;
    }

    const submitBtn = document.getElementById('submit-screenshot-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Uploading...';

    try {
      // Upload file
      const screenshotUrl = await this.uploadFile(this.uploadedScreenshot);

      // Submit to backend
      const response = await API.post(`/orders/${this.orderId}/payment/screenshot`, {
        screenshotUrl: screenshotUrl,
      });

      if (response.success) {
        this.showSuccessMessage();
      } else {
        throw new Error(response.error || 'Failed to submit payment proof');
      }
    } catch (error) {
      console.error('Error submitting payment proof:', error);
      alert('Failed to submit payment proof. Please try again or contact support.');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Payment Proof';
    }
  },

  /**
   * Upload file to server
   * @param {File} file - File to upload
   * @returns {Promise<string>} File URL
   */
  async uploadFile(file) {
    // Upload to backend server
    const formData = new FormData();
    formData.append('screenshot', file);

    const response = await API.upload('uploads/payment-screenshot', formData);

    if (!response.success) {
      throw new Error('File upload failed');
    }

    return response.url;
  },

  /**
   * Show success message
   */
  showSuccessMessage() {
    const container = document.getElementById('payment-container');
    container.innerHTML = `
      <div class="success-message">
        <div class="success-icon">
          <i class="fas fa-check-circle"></i>
        </div>
        <h2>Payment Proof Submitted!</h2>
        <p>Thank you for submitting your payment screenshot.</p>
        <p>Our team will verify your payment within 24-48 hours and send you a confirmation email.</p>
        <p>Order Number: <strong>${this.orderId}</strong></p>
        <div class="next-steps">
          <h3>What's Next?</h3>
          <ul>
            <li>Check your email for payment confirmation</li>
            <li>Your custom piece will be crafted (2-3 months)</li>
            <li>Track your order status anytime</li>
          </ul>
        </div>
        <a href="/" class="btn-primary">Return to Home</a>
      </div>
    `;
  },
};
