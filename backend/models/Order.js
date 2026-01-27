/**
 * Order Model
 * Represents a customer order with items, shipping, payment, and tracking
 */

class Order {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.orderNumber = data.orderNumber || this.generateOrderNumber();

    // Customer information
    this.customerId = data.customerId || null;
    this.customerEmail = data.customerEmail || '';
    this.customerName = data.customerName || '';
    this.customerPhone = data.customerPhone || '';

    // Order items
    this.items = data.items || []; // Array of { productId, sku, name, price, quantity, subtotal, image, customization }

    // Pricing
    this.subtotal = data.subtotal || 0;
    this.tax = data.tax || 0;
    this.shippingCost = data.shippingCost || 0;
    this.discount = data.discount || 0;
    this.total = data.total || 0;
    this.currency = data.currency || 'INR';

    // Shipping information
    this.shippingAddress = data.shippingAddress || {
      name: '',
      address: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'India',
      phone: '',
    };

    this.billingAddress = data.billingAddress || null; // null means same as shipping

    // Shipping details
    this.shippingMethod = data.shippingMethod || 'standard'; // standard, express, overnight
    this.trackingNumber = data.trackingNumber || null;
    this.carrier = data.carrier || null; // 'BlueDart', 'Delhivery', 'DTDC', etc.
    this.estimatedDelivery = data.estimatedDelivery || null;
    this.actualDelivery = data.actualDelivery || null;

    // Payment information
    this.paymentMethod = data.paymentMethod || ''; // 'zelle', 'card', 'upi', 'cod', 'netbanking'
    this.paymentStatus = data.paymentStatus || 'pending'; // pending, screenshot_submitted, payment_verified, paid, failed, refunded
    this.paymentId = data.paymentId || null; // Payment gateway transaction ID or Zelle transaction ID (entered by admin)
    this.paidAt = data.paidAt || null;

    // Zelle-specific fields
    this.paymentScreenshotUrl = data.paymentScreenshotUrl || null; // Customer uploaded screenshot
    this.zelleTransactionId = data.zelleTransactionId || null; // Admin-entered Zelle transaction ID
    this.paymentVerifiedBy = data.paymentVerifiedBy || null; // Admin ID who verified payment
    this.paymentVerifiedAt = data.paymentVerifiedAt || null;

    // Order status and timeline
    this.status = data.status || 'pending'; // pending, confirmed, processing, shipped, delivered, cancelled
    this.timeline = data.timeline || [
      {
        status: 'pending',
        timestamp: new Date().toISOString(),
        message: 'Order placed',
        updatedBy: 'system',
      },
    ];

    // Additional information
    this.notes = data.notes || ''; // Customer notes/instructions
    this.adminNotes = data.adminNotes || ''; // Internal notes
    this.source = data.source || 'website'; // website, mobile, admin

    // Timestamps
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
    this.cancelledAt = data.cancelledAt || null;

    // Metadata
    this.metadata = data.metadata || {};

    // Auto-calculate totals if not provided
    if (!data.total || data.total === 0) {
      this.calculateTotals();
    }
  }

  /**
   * Generate unique order ID
   * @returns {string} Order ID
   */
  generateId() {
    return `ord_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
  }

  /**
   * Generate order number (human-readable)
   * Format: KA-YYMMDD-XXXX
   * @returns {string} Order number
   */
  generateOrderNumber() {
    const date = new Date();
    const year = date.getFullYear().toString().substring(2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(1000 + Math.random() * 9000); // 4-digit random number

    return `KA-${year}${month}${day}-${random}`;
  }

  // Calculate order totals
  calculateTotals() {
    // Calculate subtotal from items
    this.subtotal = this.items.reduce((sum, item) => {
      return sum + item.price * item.quantity;
    }, 0);

    // Calculate tax (18% GST for India)
    this.tax = Math.round(this.subtotal * 0.18);

    // Calculate total
    this.total = this.subtotal + this.tax + this.shippingCost - this.discount;

    this.updatedAt = new Date().toISOString();
  }

  /**
   * Update order status
   * @param {string} newStatus - New status
   * @param {string} message - Status update message
   * @param {string} updatedBy - Who updated (user ID or 'system')
   */
  updateStatus(newStatus, message = '', updatedBy = 'system') {
    const validStatuses = [
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
    ];

    if (!validStatuses.includes(newStatus)) {
      throw new Error(`Invalid status: ${newStatus}`);
    }

    this.status = newStatus;
    this.updatedAt = new Date().toISOString();

    // Add to timeline
    this.timeline.push({
      status: newStatus,
      timestamp: new Date().toISOString(),
      message: message || this.getStatusMessage(newStatus),
      updatedBy,
    });

    // Set special timestamps
    if (newStatus === 'cancelled') {
      this.cancelledAt = new Date().toISOString();
    } else if (newStatus === 'delivered') {
      this.actualDelivery = new Date().toISOString();
    }
  }

  /**
   * Get default message for status
   * @param {string} status - Order status
   * @returns {string} Default message
   */
  getStatusMessage(status) {
    const messages = {
      pending: 'Order placed and awaiting confirmation',
      confirmed: 'Order confirmed and being prepared',
      processing: 'Order is being processed',
      shipped: 'Order has been shipped',
      delivered: 'Order delivered successfully',
      cancelled: 'Order cancelled',
    };

    return messages[status] || 'Status updated';
  }

  /**
   * Add tracking information
   * @param {string} trackingNumber - Tracking number
   * @param {string} carrier - Carrier name
   */
  addTracking(trackingNumber, carrier) {
    this.trackingNumber = trackingNumber;
    this.carrier = carrier;
    this.updatedAt = new Date().toISOString();

    this.timeline.push({
      status: this.status,
      timestamp: new Date().toISOString(),
      message: `Tracking number added: ${trackingNumber} (${carrier})`,
      updatedBy: 'system',
    });
  }

  /**
   * Update Zelle payment with screenshot
   * @param {string} screenshotUrl - URL/path to payment screenshot
   */
  submitPaymentScreenshot(screenshotUrl) {
    this.paymentScreenshotUrl = screenshotUrl;
    this.paymentStatus = 'screenshot_submitted';
    this.updatedAt = new Date().toISOString();

    this.timeline.push({
      status: this.status,
      timestamp: new Date().toISOString(),
      message: 'Payment screenshot submitted by customer',
      updatedBy: 'customer',
    });
  }

  /**
   * Verify Zelle payment (admin action)
   * @param {string} zelleTransactionId - Zelle transaction ID from admin
   * @param {string} adminId - Admin user ID who verified
   */
  verifyZellePayment(zelleTransactionId, adminId = 'admin') {
    this.zelleTransactionId = zelleTransactionId;
    this.paymentId = zelleTransactionId; // Also set paymentId for consistency
    this.paymentStatus = 'payment_verified';
    this.paymentVerifiedBy = adminId;
    this.paymentVerifiedAt = new Date().toISOString();
    this.paidAt = new Date().toISOString();
    this.updatedAt = new Date().toISOString();

    // Update order status to processing
    if (this.status === 'pending') {
      this.status = 'processing';
    }

    this.timeline.push({
      status: this.status,
      timestamp: new Date().toISOString(),
      message: `Payment verified - Zelle Transaction ID: ${zelleTransactionId}`,
      updatedBy: adminId,
    });
  }

  /**
   * Check if order can be cancelled
   * @returns {boolean} True if order can be cancelled
   */
  canCancel() {
    return ['pending', 'confirmed'].includes(this.status);
  }

  /**
   * Check if order is completed
   * @returns {boolean} True if order is delivered or cancelled
   */
  isCompleted() {
    return ['delivered', 'cancelled'].includes(this.status);
  }

  /**
   * Get order age in days
   * @returns {number} Days since order was created
   */
  getAgeDays() {
    const now = new Date();
    const created = new Date(this.createdAt);
    const diffTime = Math.abs(now - created);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * Validate order data
   * @returns {Object} { valid: boolean, errors: string[] }
   */
  validate() {
    const errors = [];

    // Customer information
    if (!this.customerEmail || !this.customerEmail.includes('@')) {
      errors.push('Valid customer email is required');
    }

    if (!this.customerName || this.customerName.trim().length < 2) {
      errors.push('Customer name is required');
    }

    // Items
    if (!this.items || this.items.length === 0) {
      errors.push('Order must have at least one item');
    }

    // Validate each item
    this.items.forEach((item, index) => {
      if (!item.productId) errors.push(`Item ${index + 1}: Product ID required`);
      if (!item.quantity || item.quantity < 1) errors.push(`Item ${index + 1}: Invalid quantity`);
      if (!item.price || item.price < 0) errors.push(`Item ${index + 1}: Invalid price`);
    });

    // Shipping address
    if (!this.shippingAddress.address) errors.push('Shipping address is required');
    if (!this.shippingAddress.city) errors.push('Shipping city is required');
    if (!this.shippingAddress.state) errors.push('Shipping state is required');
    if (!this.shippingAddress.postalCode) errors.push('Shipping postal code is required');

    // Totals
    if (this.total <= 0) errors.push('Order total must be greater than 0');

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Convert to JSON
   * @returns {Object} Order data
   */
  toJSON() {
    return {
      id: this.id,
      orderNumber: this.orderNumber,
      customerId: this.customerId,
      customerEmail: this.customerEmail,
      customerName: this.customerName,
      customerPhone: this.customerPhone,
      items: this.items,
      subtotal: this.subtotal,
      tax: this.tax,
      shippingCost: this.shippingCost,
      discount: this.discount,
      total: this.total,
      currency: this.currency,
      shippingAddress: this.shippingAddress,
      billingAddress: this.billingAddress,
      shippingMethod: this.shippingMethod,
      trackingNumber: this.trackingNumber,
      carrier: this.carrier,
      estimatedDelivery: this.estimatedDelivery,
      actualDelivery: this.actualDelivery,
      paymentMethod: this.paymentMethod,
      paymentStatus: this.paymentStatus,
      paymentId: this.paymentId,
      paidAt: this.paidAt,
      paymentScreenshotUrl: this.paymentScreenshotUrl,
      zelleTransactionId: this.zelleTransactionId,
      paymentVerifiedBy: this.paymentVerifiedBy,
      paymentVerifiedAt: this.paymentVerifiedAt,
      status: this.status,
      timeline: this.timeline,
      notes: this.notes,
      adminNotes: this.adminNotes,
      source: this.source,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      cancelledAt: this.cancelledAt,
      metadata: this.metadata,
      // Computed fields
      ageDays: this.getAgeDays(),
      canCancel: this.canCancel(),
      isCompleted: this.isCompleted(),
    };
  }
}

module.exports = Order;
