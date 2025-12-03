/**
 * Payment Gateway Module
 * Handles payment processing for multiple payment methods
 * Currently supports: Zelle (verification), Stripe (planned), PayPal (planned), Razorpay (planned)
 */

import { Validator } from '../utils/validation.js';
import { Storage } from '../utils/storage.js';
import { API } from '../utils/api.js';

export const Payment = {
  config: null,
  currentMethod: 'card',
  paymentStatus: null,

  // Initialize payment module
  async init() {
    console.log('💳 Payment module initialized');
    await this.loadConfig();
    return this;
  },

  // Load payment configuration
  async loadConfig() {
    try {
      this.config = await API.get('/config/payment.json');
      console.log('✅ Payment config loaded');
    } catch (error) {
      console.error('❌ Failed to load payment config:', error);
      // Fallback config
      this.config = {
        paymentGateways: {
          zelle: {
            enabled: true,
            email: 'payments@kalakrutianand.com',
            phone: '+1-555-123-4567',
          },
        },
        testMode: true,
      };
    }
  },

  /**
   * Set current payment method
   * @param {string} method - Payment method: card, zelle, paypal, or razorpay
   */
  setMethod(method) {
    this.currentMethod = method;
    console.log(`💳 Payment method set to: ${method}`);
  },

  /**
   * Process Zelle payment verification
   * @param {Object} paymentData - Payment details
   * @returns {Promise<Object>} Payment result
   */
  async processZellePayment(paymentData) {
    const { transactionId, email, amount } = paymentData;

    // Validate inputs
    if (!transactionId || transactionId.trim().length < 5) {
      throw new Error('Please enter a valid Zelle transaction ID (at least 5 characters)');
    }

    if (!email || !Validator.isValidEmail(email)) {
      throw new Error('Please enter a valid email address');
    }

    if (!amount || amount <= 0) {
      throw new Error('Invalid payment amount');
    }

    console.log('🔄 Processing Zelle payment verification...');

    // Create payment record
    const paymentRecord = {
      id: this.generatePaymentId(),
      method: 'zelle',
      transactionId: transactionId.trim(),
      email: email.trim().toLowerCase(),
      amount: amount,
      status: 'pending_verification',
      submittedAt: new Date().toISOString(),
      verifiedAt: null,
      verifiedBy: null,
    };

    // Store in pending payments
    this.savePendingPayment(paymentRecord);

    // In production, this would send to backend for admin verification
    // For now, simulate async verification
    if (this.config.testMode) {
      console.log('⚠️ Test mode: Payment requires admin verification');
    }

    console.log('✅ Zelle payment submitted for verification:', paymentRecord.id);

    return {
      success: true,
      paymentId: paymentRecord.id,
      status: 'pending_verification',
      message:
        'Payment submitted successfully. Your order will be confirmed once the payment is verified by our team.',
    };
  },

  /**
   * Process card payment (Stripe integration - planned)
   * @param {Object} cardData - Card details
   * @returns {Promise<Object>} Payment result
   */
  async processCardPayment(cardData) {
    // TODO: Implement Stripe integration
    console.log('⚠️ Stripe integration not yet implemented');

    // Placeholder for future Stripe implementation
    return {
      success: false,
      message: 'Card payment integration coming soon. Please use Zelle for now.',
    };
  },

  /**
   * Process PayPal payment (planned)
   * @param {Object} paypalData - PayPal details
   * @returns {Promise<Object>} Payment result
   */
  async processPayPalPayment(paypalData) {
    // TODO: Implement PayPal integration
    console.log('⚠️ PayPal integration not yet implemented');

    return {
      success: false,
      message: 'PayPal integration coming soon. Please use Zelle for now.',
    };
  },

  /**
   * Process Razorpay payment (planned)
   * @param {Object} razorpayData - Razorpay details
   * @returns {Promise<Object>} Payment result
   */
  async processRazorpayPayment(razorpayData) {
    // TODO: Implement Razorpay integration
    console.log('⚠️ Razorpay integration not yet implemented');

    return {
      success: false,
      message: 'Razorpay integration coming soon. Please use Zelle for now.',
    };
  },

  /**
   * Process payment based on current method
   * @param {Object} paymentData - Payment details
   * @returns {Promise<Object>} Payment result
   */
  async processPayment(paymentData) {
    this.paymentStatus = 'processing';

    try {
      let result;

      switch (this.currentMethod) {
        case 'zelle':
          result = await this.processZellePayment(paymentData);
          break;
        case 'card':
          result = await this.processCardPayment(paymentData);
          break;
        case 'paypal':
          result = await this.processPayPalPayment(paymentData);
          break;
        case 'razorpay':
          result = await this.processRazorpayPayment(paymentData);
          break;
        default:
          throw new Error(`Unknown payment method: ${this.currentMethod}`);
      }

      this.paymentStatus = result.success ? 'completed' : 'failed';
      return result;
    } catch (error) {
      this.paymentStatus = 'failed';
      console.error('❌ Payment processing error:', error);
      throw error;
    }
  },

  /**
   * Verify a Zelle payment (admin function)
   * @param {string} paymentId - Payment ID to verify
   * @param {boolean} approved - Whether payment is approved
   * @param {string} adminNote - Optional admin note
   * @returns {Object} Verification result
   */
  verifyZellePayment(paymentId, approved, adminNote = '') {
    const pendingPayments = this.getPendingPayments();
    const payment = pendingPayments.find((p) => p.id === paymentId);

    if (!payment) {
      throw new Error('Payment not found');
    }

    payment.status = approved ? 'verified' : 'rejected';
    payment.verifiedAt = new Date().toISOString();
    payment.adminNote = adminNote;

    // Update storage
    const updatedPayments = pendingPayments.map((p) => (p.id === paymentId ? payment : p));
    Storage.set('pendingPayments', updatedPayments);

    console.log(`✅ Payment ${approved ? 'approved' : 'rejected'}:`, paymentId);

    return {
      success: true,
      payment: payment,
    };
  },

  /**
   * Get payment status
   * @param {string} paymentId - Payment ID
   * @returns {Object|null} Payment details
   */
  getPaymentStatus(paymentId) {
    const pendingPayments = this.getPendingPayments();
    return pendingPayments.find((p) => p.id === paymentId) || null;
  },

  /**
   * Save pending payment
   * @param {Object} payment - Payment record
   */
  savePendingPayment(payment) {
    const pendingPayments = this.getPendingPayments();
    pendingPayments.push(payment);
    Storage.set('pendingPayments', pendingPayments);
  },

  /**
   * Get all pending payments
   * @returns {Array} List of pending payments
   */
  getPendingPayments() {
    return Storage.get('pendingPayments') || [];
  },

  /**
   * Get pending payments by status
   * @param {string} status - Payment status filter
   * @returns {Array} Filtered payments
   */
  getPendingPaymentsByStatus(status) {
    const allPayments = this.getPendingPayments();
    return status ? allPayments.filter((p) => p.status === status) : allPayments;
  },

  /**
   * Generate unique payment ID
   * @returns {string} Payment ID
   */
  generatePaymentId() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, '0');
    return `PAY${timestamp}${random}`;
  },

  /**
   * Format payment method for display
   * @param {string} method - Payment method
   * @returns {string} Formatted name
   */
  formatPaymentMethod(method) {
    const methods = {
      card: 'Credit/Debit Card',
      zelle: 'Zelle',
      paypal: 'PayPal',
      razorpay: 'Razorpay (UPI/Cards)',
    };
    return methods[method] || method;
  },

  /**
   * Get payment method icon
   * @param {string} method - Payment method
   * @returns {string} Icon emoji
   */
  getPaymentIcon(method) {
    const icons = {
      card: '💳',
      zelle: '💰',
      paypal: '🅿️',
      razorpay: '💵',
    };
    return icons[method] || '💳';
  },

  /**
   * Validate payment data before processing
   * @param {string} method - Payment method
   * @param {Object} data - Payment data
   * @returns {Object} Validation result
   */
  validatePaymentData(method, data) {
    const errors = [];

    switch (method) {
      case 'zelle':
        if (!data.transactionId || data.transactionId.trim().length < 5) {
          errors.push('Please enter a valid Zelle transaction ID');
        }
        if (!data.email || !Validator.isValidEmail(data.email)) {
          errors.push('Please enter a valid email address');
        }
        if (!data.amount || data.amount <= 0) {
          errors.push('Invalid payment amount');
        }
        break;

      case 'card':
        if (!data.cardNumber || !Validator.isValidCardNumber(data.cardNumber)) {
          errors.push('Please enter a valid card number');
        }
        if (!data.expiry || !Validator.isValidExpiry(data.expiry)) {
          errors.push('Please enter a valid expiry date');
        }
        if (!data.cvv || !Validator.isValidCVV(data.cvv)) {
          errors.push('Please enter a valid CVV');
        }
        break;

      default:
        errors.push('Please select a payment method');
    }

    return {
      isValid: errors.length === 0,
      errors: errors,
    };
  },
};

// Auto-initialize when imported
Payment.init();
