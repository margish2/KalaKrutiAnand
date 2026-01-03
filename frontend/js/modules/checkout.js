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
import { Shipping } from './shipping.js';
import { Payment } from './payment.js';
import { analytics } from '../utils/analytics.js';

export const Checkout = {
  orderData: {
    contact: {},
    shipping: {},
    payment: {},
  },
  paymentMethod: 'card',
  paymentResult: null,
  shippingMethod: 'standard',
  shippingCost: 0,
  cartData: null,

  /**
   * Initialize checkout
   */
  init() {
    console.log('💳 Checkout module initializing...');

    // Initialize shipping module
    Shipping.init();

    // Load cart items for review
    this.loadCartItems();

    // Load shipping options
    this.loadShippingOptions();

    // Set up payment method listeners
    this.setupPaymentMethodListeners();

    // Set up form submission
    this.setupFormSubmission();

    console.log('✅ Checkout initialized');
  },

  // Load cart items into checkout summary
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

      if (subtotalEl) subtotalEl.textContent = checkoutData.subtotal;
      if (taxEl) taxEl.textContent = checkoutData.tax;
      if (totalEl) totalEl.textContent = checkoutData.total;

      // Store cart data for shipping calculations
      this.cartData = checkoutData;

      // Now calculate shipping cost since cart data is loaded
      this.updateShippingCost();

      console.log(`📦 Loaded ${checkoutData.items.length} items for checkout`);
    });
  },

  // Load shipping options
  loadShippingOptions() {
    const container = document.getElementById('shipping-methods');
    if (!container) return;

    // Get country from form if available (India by default)
    const country = 'India'; // Can be updated based on country selector

    // Get available methods
    const methods = Shipping.getAvailableMethods(country);

    // Render shipping methods
    container.innerHTML = methods
      .map(
        (method) => `
      <label class="shipping-method ${method.id === this.shippingMethod ? 'selected' : ''}">
        <input 
          type="radio" 
          name="shipping-method" 
          value="${method.id}" 
          ${method.id === this.shippingMethod ? 'checked' : ''}
        />
        <div class="shipping-method-header">
          <span class="shipping-method-icon">${method.icon}</span>
          <span class="shipping-method-name">${method.name}</span>
        </div>
        <div class="shipping-method-description">${method.description}</div>
        <div class="shipping-method-price ${method.baseCost === 0 ? 'free' : ''}">
          ${method.baseCost === 0 ? 'FREE' : method.currency === 'USD' ? `$${method.baseCost}+` : `₹${method.baseCost}+`}
        </div>
        ${method.note ? `<div class="shipping-method-note">${method.note}</div>` : ''}
      </label>
    `
      )
      .join('');

    // Add event listeners
    const shippingRadios = container.querySelectorAll('input[name="shipping-method"]');
    shippingRadios.forEach((radio) => {
      radio.addEventListener('change', (e) => {
        this.handleShippingChange(e.target.value);
      });
    });

    // Calculate initial shipping cost
    this.updateShippingCost();
  },

  /**
   * Handle shipping method change
   * @param {string} method - Selected shipping method
   */
  handleShippingChange(method) {
    this.shippingMethod = method;
    Shipping.selectMethod(method);

    // Update selected state
    document.querySelectorAll('.shipping-method').forEach((el) => {
      el.classList.remove('selected');
    });
    const selectedLabel = document
      .querySelector(`input[value="${method}"]`)
      ?.closest('.shipping-method');
    if (selectedLabel) {
      selectedLabel.classList.add('selected');
    }

    // Show/hide pickup locations
    const pickupSection = document.getElementById('pickup-locations');
    if (method === 'pickup') {
      this.loadPickupLocations();
      pickupSection?.classList.remove('hidden');
    } else {
      pickupSection?.classList.add('hidden');
    }

    // Update delivery estimate
    this.updateDeliveryEstimate(method);

    // Recalculate shipping cost
    this.updateShippingCost();
  },

  // Load pickup locations
  loadPickupLocations() {
    const container = document.getElementById('pickup-locations-list');
    if (!container) return;

    const locations = Shipping.getPickupLocations();

    container.innerHTML = locations
      .map(
        (loc) => `
      <label class="pickup-location ${loc.id === Shipping.selectedLocation ? 'selected' : ''}">
        <input 
          type="radio" 
          name="pickup-location" 
          value="${loc.id}"
          ${loc.id === Shipping.selectedLocation ? 'checked' : ''}
        />
        <div class="pickup-location-info">
          <div class="pickup-location-name">${loc.name}</div>
          <div class="pickup-location-address">
            ${loc.address}, ${loc.city}, ${loc.state} - ${loc.pincode}
          </div>
          <div class="pickup-location-details">
            <span class="pickup-location-detail">📞 ${loc.phone}</span>
            <span class="pickup-location-detail">🕒 ${loc.hours}</span>
          </div>
        </div>
      </label>
    `
      )
      .join('');

    // Add event listeners
    const locationRadios = container.querySelectorAll('input[name="pickup-location"]');
    locationRadios.forEach((radio) => {
      radio.addEventListener('change', (e) => {
        Shipping.selectPickupLocation(e.target.value);

        // Update selected state
        document.querySelectorAll('.pickup-location').forEach((el) => {
          el.classList.remove('selected');
        });
        e.target.closest('.pickup-location')?.classList.add('selected');
      });
    });
  },

  /**
   * Update delivery estimate
   * @param {string} method - Shipping method
   */
  updateDeliveryEstimate(method) {
    const estimateEl = document.getElementById('delivery-date');
    if (!estimateEl) return;

    const estimate = Shipping.estimateDelivery(method);
    estimateEl.textContent = estimate.text;
  },

  // Update shipping cost
  updateShippingCost() {
    // Guard: Don't calculate if cart data isn't loaded yet
    if (!this.cartData) {
      console.log('⏳ Waiting for cart data to load before calculating shipping...');
      return;
    }

    const pincodeInput = document.querySelector(
      '#checkout-form input[id*="zip"], input[id*="pincode"]'
    );
    const pincode = pincodeInput?.value || '';

    // Calculate shipping cost
    this.shippingCost = Shipping.calculateShippingCost(this.shippingMethod, this.cartData, pincode);

    // Update display
    const shippingEl = document.getElementById('checkout-shipping');
    const shippingDisplayEl = document.getElementById('checkout-shipping-display');

    if (this.shippingCost === 0) {
      if (shippingDisplayEl)
        shippingDisplayEl.innerHTML = '<span class="free-shipping">FREE</span>';
    } else {
      if (shippingEl) shippingEl.textContent = this.shippingCost;
      if (shippingDisplayEl)
        shippingDisplayEl.innerHTML = `₹<span id="checkout-shipping">${this.shippingCost}</span>`;
    }

    // Update total
    this.updateTotal();
  },

  // Update checkout total
  updateTotal() {
    if (!this.cartData) return;

    const total = this.cartData.subtotal + this.cartData.tax + this.shippingCost;
    const totalEl = document.getElementById('checkout-total');
    if (totalEl) totalEl.textContent = total;
  },

  // Setup payment method listeners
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
   * @param {string} method - Payment method: card, zelle, paypal, or razorpay
   */
  setPaymentMethod(method) {
    this.paymentMethod = method;
    Payment.setMethod(method);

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

  // Setup form submission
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

      // Track begin checkout
      analytics.beginCheckout(checkoutData.items, checkoutData.total);

      // Process payment first
      let paymentData = null;
      if (this.paymentMethod === 'zelle') {
        const transactionId = document.getElementById('zelle-transaction-id')?.value;
        paymentData = {
          transactionId: transactionId,
          email: this.orderData.contact.email,
          amount: checkoutData.total,
        };

        // Process Zelle payment
        try {
          this.paymentResult = await Payment.processPayment(paymentData);

          if (!this.paymentResult.success) {
            Notify.error(this.paymentResult.message || 'Payment processing failed');
            return;
          }

          // Add payment info to order data
          this.orderData.payment.paymentId = this.paymentResult.paymentId;
          this.orderData.payment.status = this.paymentResult.status;
          this.orderData.payment.transactionId = transactionId;

          Notify.info(this.paymentResult.message);
        } catch (error) {
          console.error('❌ Payment error:', error);
          Notify.error(error.message || 'Payment processing failed. Please try again.');
          return;
        }
      } else {
        // For other payment methods (card, paypal, razorpay)
        Notify.warning('Only Zelle payment is currently supported. Other methods coming soon!');
        return;
      }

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

      // Track purchase conversion
      analytics.purchase({
        orderNumber: orderDetails.orderId,
        total: orderDetails.totals.total,
        tax: orderDetails.totals.tax,
        items: orderDetails.items,
      });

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
    const modal = document.getElementById('order-modal');
    const detailsContainer = document.getElementById('order-confirmation-details');

    // Build confirmation HTML
    let html = `
      <div class="order-confirm-header">
        <h3>Order #${orderDetails.orderId}</h3>
        <p class="order-date">${new Date(orderDetails.createdAt).toLocaleDateString()}</p>
      </div>
    `;

    // Show payment status if Zelle
    if (
      orderDetails.payment.method === 'zelle' &&
      orderDetails.payment.status === 'pending_verification'
    ) {
      html += `
        <div class="alert alert--warning">
          <strong>⏳ Payment Verification Pending</strong>
          <p>Your Zelle payment is being verified by our team. You will receive a confirmation email once verified (usually within 24 hours).</p>
          <p><strong>Transaction ID:</strong> ${orderDetails.payment.transactionId}</p>
          <p><strong>Payment ID:</strong> ${orderDetails.payment.paymentId}</p>
        </div>
      `;
    }

    html += `
      <div class="order-summary-details">
        <h4>Order Summary</h4>
        <div class="order-items">
          ${orderDetails.items
            .map(
              (item) => `
            <div class="order-item">
              <span>${item.name} × ${item.quantity}</span>
              <span>₹${Formatter.formatPrice(item.price * item.quantity)}</span>
            </div>
          `
            )
            .join('')}
        </div>
        <div class="order-totals">
          <div class="total-row">
            <span>Subtotal:</span>
            <span>₹${Formatter.formatPrice(orderDetails.totals.subtotal)}</span>
          </div>
          <div class="total-row">
            <span>Tax:</span>
            <span>₹${Formatter.formatPrice(orderDetails.totals.tax)}</span>
          </div>
          <div class="total-row total-final">
            <strong>Total:</strong>
            <strong>₹${Formatter.formatPrice(orderDetails.totals.total)}</strong>
          </div>
        </div>
      </div>
      
      <div class="shipping-details">
        <h4>Shipping Address</h4>
        <p>
          ${orderDetails.contact.name}<br>
          ${orderDetails.shipping.address}<br>
          ${orderDetails.shipping.city}, ${orderDetails.shipping.state} ${orderDetails.shipping.zipCode}<br>
          ${orderDetails.contact.phone}
        </p>
      </div>

      <div class="payment-method-info">
        <h4>Payment Method</h4>
        <p>${Payment.getPaymentIcon(orderDetails.payment.method)} ${Payment.formatPaymentMethod(orderDetails.payment.method)}</p>
      </div>
    `;

    if (detailsContainer) {
      detailsContainer.innerHTML = html;
    }

    if (modal) {
      modal.classList.remove('hidden');
      modal.style.display = 'flex';
    }

    Notify.success('Order placed successfully!');

    // Set up modal close handlers
    const continueBtn = document.getElementById('continue-shopping');
    if (continueBtn) {
      continueBtn.onclick = () => {
        if (modal) {
          modal.classList.add('hidden');
          modal.style.display = 'none';
        }
        window.location.hash = '#products';
      };
    }

    const closeBtn = modal?.querySelector('.modal-close');
    if (closeBtn) {
      closeBtn.onclick = () => {
        if (modal) {
          modal.classList.add('hidden');
          modal.style.display = 'none';
        }
      };
    }
  },
};
