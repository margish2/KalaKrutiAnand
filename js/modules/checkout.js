/**
 * Checkout Module
 * Handles checkout process and payment
 */

import { Validator } from '../utils/validation.js';
import { Formatter } from '../utils/formatter.js';
import { Notify } from '../utils/notify.js';
import { Sanitizer } from '../utils/sanitizer.js';
import { rateLimiter } from '../utils/rate-limiter.js';
import { notificationService } from '../services/notification-service.js';

export const Checkout = {
  orderData: {
    contact: {},
    shipping: {},
    payment: {},
  },
  paymentMethod: 'card',

  /**
   * Initialize checkout
   */
  init() {
    console.log('💳 Checkout module initializing...');

    // Load cart items for review
    this.loadCartItems();

    // Set up payment method listeners
    this.setupPaymentMethodListeners();

    // Set up form submission
    this.setupFormSubmission();

    console.log('✅ Checkout initialized');
  },

  /**
   * Load cart items into checkout summary
   */
  loadCartItems() {
    // Import Cart module dynamically
    import('./cart.js').then(({ Cart }) => {
      const checkoutData = Cart.getCheckoutData();

      // Render items
      const itemsContainer = document.getElementById('checkout-items');
      if (itemsContainer) {
        if (checkoutData.items.length === 0) {
          itemsContainer.innerHTML = '<p>Your cart is empty. Please add items before checkout.</p>';

          // Disable checkout button
          const checkoutBtn = document.getElementById('checkout-submit-btn');
          if (checkoutBtn) checkoutBtn.disabled = true;
          return;
        }

        itemsContainer.innerHTML = checkoutData.items
          .map(
            (item) => `
          <div class="checkout-item">
            <div class="checkout-item-info">
              <span class="checkout-item-name">${item.name}</span>
              <span class="checkout-item-qty">×${item.quantity}</span>
            </div>
            <div class="checkout-item-price">
              ${Formatter.currency(item.price * item.quantity)}
            </div>
          </div>
        `
          )
          .join('');
      }

      // Display totals
      const subtotalEl = document.getElementById('checkout-subtotal');
      const taxEl = document.getElementById('checkout-tax');
      const totalEl = document.getElementById('checkout-total');

      if (subtotalEl) subtotalEl.textContent = Formatter.currency(checkoutData.subtotal);
      if (taxEl) taxEl.textContent = Formatter.currency(checkoutData.tax);
      if (totalEl) totalEl.textContent = Formatter.currency(checkoutData.total);

      console.log(`📦 Loaded ${checkoutData.items.length} items for checkout`);
    });
  },

  /**
   * Setup payment method listeners
   */
  setupPaymentMethodListeners() {
    const paymentRadios = document.querySelectorAll('input[name="payment-method"]');

    paymentRadios.forEach((radio) => {
      radio.addEventListener('change', (e) => {
        this.setPaymentMethod(e.target.value);
      });
    });

    // Set initial method
    const selectedMethod = document.querySelector('input[name="payment-method"]:checked');
    if (selectedMethod) {
      this.setPaymentMethod(selectedMethod.value);
    }
  },

  /**
   * Change payment method
   * @param {string} method - 'card', 'zelle', 'paypal', or 'razorpay'
   */
  setPaymentMethod(method) {
    this.paymentMethod = method;

    // Hide all payment forms
    document.querySelectorAll('.payment-form').forEach((form) => {
      form.style.display = 'none';
    });

    // Show selected payment form
    const selectedForm = document.getElementById(`${method}-form`);
    if (selectedForm) {
      selectedForm.style.display = 'block';
    }

    console.log(`💳 Payment method set to: ${method}`);
  },

  /**
   * Setup form submission
   */
  setupFormSubmission() {
    const checkoutForm = document.getElementById('checkout-form');

    if (checkoutForm) {
      checkoutForm.addEventListener('submit', (e) => {
        this.submitOrder(e);
      });
    }
  },

  /**
   * Validate checkout form
   * @returns {Object} Validation result with isValid and errors
   */
  validateForm() {
    const errors = [];

    // Validate contact information
    const email = document.getElementById('contact-email')?.value;
    const phone = document.getElementById('contact-phone')?.value;

    if (!email || !Validator.isValidEmail(email)) {
      errors.push('Please enter a valid email address');
    }

    if (!phone || !Validator.isValidPhone(phone)) {
      errors.push('Please enter a valid phone number');
    }

    // Validate shipping address
    const address = document.getElementById('shipping-address')?.value;
    const city = document.getElementById('shipping-city')?.value;
    const zipCode = document.getElementById('shipping-zip')?.value;

    if (!Validator.isRequired(address)) {
      errors.push('Shipping address is required');
    }

    if (!Validator.isRequired(city)) {
      errors.push('City is required');
    }

    if (!Validator.isRequired(zipCode)) {
      errors.push('ZIP code is required');
    }

    // Validate payment details based on method
    if (this.paymentMethod === 'card') {
      const cardNumber = document.getElementById('card-number')?.value;
      const cardExpiry = document.getElementById('card-expiry')?.value;
      const cardCVV = document.getElementById('card-cvv')?.value;

      if (!cardNumber || !Validator.isValidCardNumber(cardNumber)) {
        errors.push('Please enter a valid card number');
      }

      if (!Validator.isRequired(cardExpiry)) {
        errors.push('Card expiry date is required');
      }

      if (!cardCVV || !Validator.isValidCVV(cardCVV)) {
        errors.push('Please enter a valid CVV');
      }
    } else if (this.paymentMethod === 'zelle') {
      const zelleEmail = document.getElementById('zelle-email')?.value;
      const transactionId = document.getElementById('zelle-transaction-id')?.value;

      if (!zelleEmail || !Validator.isValidEmail(zelleEmail)) {
        errors.push('Please enter a valid Zelle email');
      }

      if (!Validator.isRequired(transactionId)) {
        errors.push('Transaction ID is required');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },

  /**
   * Process order submission
   * @param {Event} event - Form submit event
   */
  async submitOrder(event) {
    event.preventDefault();

    console.log('📝 Processing order...');

    // Validate form
    const validation = this.validateForm();

    if (!validation.isValid) {
      validation.errors.forEach((error) => Notify.error(error));
      return;
    }

    // Get email for rate limiting
    const email = document.getElementById('contact-email')?.value.toLowerCase();

    // Check rate limiting
    if (!rateLimiter.attempt('checkout', email)) {
      const resetTime = rateLimiter.getTimeUntilReset('checkout', email);
      Notify.error(
        `Too many checkout attempts. Please try again in ${Math.ceil(resetTime / 60)} minutes.`
      );
      return;
    }

    // Show loading state
    const submitBtn = document.getElementById('checkout-submit-btn');
    const originalText = submitBtn?.textContent;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Processing...';
    }

    try {
      // Collect form data
      this.orderData = {
        contact: {
          email: Sanitizer.cleanInput(document.getElementById('contact-email')?.value),
          phone: Sanitizer.cleanInput(document.getElementById('contact-phone')?.value),
          name: Sanitizer.cleanInput(document.getElementById('contact-name')?.value),
        },
        shipping: {
          address: Sanitizer.cleanInput(document.getElementById('shipping-address')?.value),
          city: Sanitizer.cleanInput(document.getElementById('shipping-city')?.value),
          state: Sanitizer.cleanInput(document.getElementById('shipping-state')?.value),
          zipCode: Sanitizer.cleanInput(document.getElementById('shipping-zip')?.value),
          country: Sanitizer.cleanInput(document.getElementById('shipping-country')?.value),
        },
        payment: {
          method: this.paymentMethod,
        },
      };

      // Get cart data
      const { Cart } = await import('./cart.js');
      const checkoutData = Cart.getCheckoutData();

      const orderDetails = {
        orderId: this.generateOrderId(),
        items: checkoutData.items,
        totals: {
          subtotal: checkoutData.subtotal,
          tax: checkoutData.tax,
          total: checkoutData.total,
        },
        ...this.orderData,
        createdAt: new Date().toISOString(),
      };

      // TODO: Send to backend API when available
      // const response = await API.post('/orders', orderDetails);

      // For now, simulate successful order
      await this.simulateOrderProcessing(orderDetails);

      // Send order confirmation notifications
      await this.sendOrderNotifications(orderDetails);

      // Clear cart
      Cart.clear();

      // Show confirmation
      this.showConfirmation(orderDetails);

      console.log('✅ Order placed successfully:', orderDetails.orderId);
    } catch (error) {
      console.error('❌ Order processing failed:', error);
      Notify.error('Order processing failed. Please try again.');
    } finally {
      // Restore button state
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    }
  },

  /**
   * Simulate order processing (temporary until backend is ready)
   * @param {Object} orderDetails - Order data
   */
  async simulateOrderProcessing(orderDetails) {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Store order in localStorage for now
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push(orderDetails);
    localStorage.setItem('orders', JSON.stringify(orders));
  },

  /**
   * Send order confirmation notifications
   * @param {Object} orderDetails - Order data
   */
  async sendOrderNotifications(orderDetails) {
    try {
      const notificationData = {
        orderId: orderDetails.orderId,
        customerName: orderDetails.contact.name,
        customerEmail: orderDetails.contact.email,
        customerPhone: orderDetails.contact.phone,
        totalAmount: orderDetails.totals.total,
        orderDate: orderDetails.createdAt,
        items: orderDetails.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
        })),
        shippingAddress: {
          name: orderDetails.contact.name,
          address: orderDetails.shipping.address,
          city: orderDetails.shipping.city,
          state: orderDetails.shipping.state,
          zipCode: orderDetails.shipping.zipCode,
          phone: orderDetails.contact.phone,
        },
      };

      await notificationService.notifyOrderConfirmation(notificationData);
      console.log('✅ Order notifications sent');
    } catch (error) {
      console.error('❌ Failed to send order notifications:', error);
      // Don't throw - order was successful, notification failure is non-critical
    }
  },

  /**
   * Generate unique order ID
   * @returns {string} Order ID
   */
  generateOrderId() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `KA-${timestamp}-${random}`;
  },

  /**
   * Show order confirmation
   * @param {Object} orderDetails - Order confirmation data
   */
  showConfirmation(orderDetails) {
    const modal = document.getElementById('confirmation-modal');
    const orderIdEl = document.getElementById('confirmation-order-id');
    const orderTotalEl = document.getElementById('confirmation-total');

    if (orderIdEl) {
      orderIdEl.textContent = orderDetails.orderId;
    }

    if (orderTotalEl) {
      orderTotalEl.textContent = Formatter.currency(orderDetails.totals.total);
    }

    if (modal) {
      modal.style.display = 'flex';
    }

    Notify.success('Order placed successfully!');

    // Navigate to home after delay
    setTimeout(() => {
      if (modal) modal.style.display = 'none';

      // Navigate to home
      import('./navigation.js').then(({ Navigation }) => {
        Navigation.navigateTo('home');
      });
    }, 5000);
  },
};
