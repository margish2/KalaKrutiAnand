/**
 * SMS Service
 * Handles SMS notifications for order updates and confirmations
 * NOTE: This is a frontend interface. Actual SMS sending MUST happen on backend.
 */

import { Sanitizer } from '../utils/sanitizer.js';

// SMS templates for different notification types
const SMSTemplates = {
  // Order confirmation SMS
  orderConfirmation: (order) => ({
    to: order.phone,
    message: `KalaKruti Anand: Order #${order.orderId} confirmed! Total: ₹${order.totalAmount}. Track: ${window.location.origin}/track/${order.orderId}`,
  }),

  // Order shipped SMS
  orderShipped: (order) => ({
    to: order.phone,
    message: `KalaKruti Anand: Your order #${order.orderId} has shipped! ${order.trackingNumber ? `Tracking: ${order.trackingNumber}` : 'Check email for details'}`,
  }),

  // Order out for delivery SMS
  orderOutForDelivery: (order) => ({
    to: order.phone,
    message: `KalaKruti Anand: Your order #${order.orderId} is out for delivery today. Please be available to receive it.`,
  }),

  // Order delivered SMS
  orderDelivered: (order) => ({
    to: order.phone,
    message: `KalaKruti Anand: Order #${order.orderId} delivered! Enjoy your purchase. Need help? Call +91 98765 43210`,
  }),

  // Order cancelled SMS
  orderCancelled: (order) => ({
    to: order.phone,
    message: `KalaKruti Anand: Order #${order.orderId} cancelled. Refund of ₹${order.refundAmount || order.totalAmount} will be processed in 5-7 days.`,
  }),

  // Appointment confirmation SMS
  appointmentConfirmation: (appointment) => ({
    to: appointment.phone,
    message: `KalaKruti Anand: Appointment confirmed for ${new Date(appointment.date).toLocaleDateString()} at ${appointment.time}. See you there!`,
  }),

  // Appointment reminder SMS (sent 24h before)
  appointmentReminder: (appointment) => ({
    to: appointment.phone,
    message: `KalaKruti Anand: Reminder - Your appointment is tomorrow at ${appointment.time}. Need to reschedule? Call +91 98765 43210`,
  }),

  // Payment pending reminder
  paymentPending: (order) => ({
    to: order.phone,
    message: `KalaKruti Anand: Payment pending for order #${order.orderId}. Complete payment: ${window.location.origin}/orders/${order.orderId}/pay`,
  }),

  // OTP verification
  otpVerification: (otp) => ({
    to: otp.phone,
    message: `KalaKruti Anand: Your verification code is ${otp.code}. Valid for 10 minutes. Do not share this code.`,
  }),

  // Order ready for pickup
  readyForPickup: (order) => ({
    to: order.phone,
    message: `KalaKruti Anand: Order #${order.orderId} ready for pickup at ${order.pickupLocation}. Pickup hours: 10 AM - 6 PM`,
  }),
};

// SMS Service Class
export class SMSService {
  constructor() {
    this.apiEndpoint = import.meta.env?.VITE_SMS_API_ENDPOINT || '/api/sms/send';
    this.queue = [];
    this.maxLength = 160; // Standard SMS length
    this.retryAttempts = 3;
  }

  /**
   * Validate phone number
   * @param {string} phone - Phone number
   * @returns {boolean} Is valid
   */
  validatePhone(phone) {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');

    // Indian phone numbers: 10 digits starting with 6-9
    // Or with country code: +91 followed by 10 digits
    const indianPattern = /^([6-9]\d{9})$/;
    const indianWithCode = /^(91[6-9]\d{9})$/;

    return indianPattern.test(cleaned) || indianWithCode.test(cleaned);
  }

  /**
   * Format phone number to E.164 format
   * @param {string} phone - Phone number
   * @returns {string} Formatted phone
   */
  formatPhone(phone) {
    const cleaned = phone.replace(/\D/g, '');

    // Add country code if missing
    if (cleaned.length === 10) {
      return `+91${cleaned}`;
    } else if (cleaned.length === 12 && cleaned.startsWith('91')) {
      return `+${cleaned}`;
    }

    return phone;
  }

  /**
   * Truncate message to SMS length limit
   * @param {string} message - Message text
   * @returns {string} Truncated message
   */
  truncateMessage(message) {
    if (message.length <= this.maxLength) {
      return message;
    }

    // Truncate and add ellipsis
    return message.substring(0, this.maxLength - 3) + '...';
  }

  /**
   * Send SMS (queues for backend processing)
   * @param {Object} smsData - SMS data
   * @returns {Promise<Object>} Send result
   */
  async send(smsData) {
    // Validate phone number
    if (!smsData.to || !this.validatePhone(smsData.to)) {
      throw new Error('Invalid phone number');
    }

    // Validate message
    if (!smsData.message || smsData.message.trim().length === 0) {
      throw new Error('SMS message is required');
    }

    // Format and sanitize
    const sanitizedSMS = {
      to: this.formatPhone(smsData.to),
      message: this.truncateMessage(Sanitizer.cleanInput(smsData.message)),
      from: smsData.from || import.meta.env?.VITE_SMS_SENDER_ID || 'KALAANAND',
      priority: smsData.priority || 'normal', // normal, high
    };

    // Queue SMS for sending
    this.queue.push(sanitizedSMS);

    // Send to backend API
    try {
      const response = await this.sendToBackend(sanitizedSMS);
      console.log('✅ SMS sent successfully:', response);
      return { success: true, messageId: response.messageId };
    } catch (error) {
      console.error('❌ SMS send failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send SMS via backend API
   * @param {Object} sms - SMS data
   * @returns {Promise<Object>} API response
   */
  async sendToBackend(sms) {
    // NOTE: This requires backend implementation with Twilio, AWS SNS, or similar
    // For now, simulate the API call

    if (import.meta.env?.MODE === 'development') {
      console.log('📱 [DEV MODE] SMS would be sent:', sms);
      return { messageId: `dev-sms-${Date.now()}`, status: 'queued' };
    }

    const response = await fetch(this.apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': sessionStorage.getItem('csrf_token'),
      },
      body: JSON.stringify(sms),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to send SMS');
    }

    return await response.json();
  }

  /**
   * Send order confirmation SMS
   * @param {Object} order - Order data
   * @returns {Promise<Object>} Send result
   */
  async sendOrderConfirmation(order) {
    const sms = SMSTemplates.orderConfirmation(order);
    return await this.send(sms);
  }

  /**
   * Send order shipped SMS
   * @param {Object} order - Order data with shipping info
   * @returns {Promise<Object>} Send result
   */
  async sendOrderShipped(order) {
    const sms = SMSTemplates.orderShipped(order);
    return await this.send(sms);
  }

  /**
   * Send order out for delivery SMS
   * @param {Object} order - Order data
   * @returns {Promise<Object>} Send result
   */
  async sendOrderOutForDelivery(order) {
    const sms = SMSTemplates.orderOutForDelivery(order);
    return await this.send(sms);
  }

  /**
   * Send order delivered SMS
   * @param {Object} order - Order data
   * @returns {Promise<Object>} Send result
   */
  async sendOrderDelivered(order) {
    const sms = SMSTemplates.orderDelivered(order);
    return await this.send(sms);
  }

  /**
   * Send order cancelled SMS
   * @param {Object} order - Order data
   * @returns {Promise<Object>} Send result
   */
  async sendOrderCancelled(order) {
    const sms = SMSTemplates.orderCancelled(order);
    return await this.send(sms);
  }

  /**
   * Send appointment confirmation SMS
   * @param {Object} appointment - Appointment data
   * @returns {Promise<Object>} Send result
   */
  async sendAppointmentConfirmation(appointment) {
    const sms = SMSTemplates.appointmentConfirmation(appointment);
    return await this.send(sms);
  }

  /**
   * Send appointment reminder SMS
   * @param {Object} appointment - Appointment data
   * @returns {Promise<Object>} Send result
   */
  async sendAppointmentReminder(appointment) {
    const sms = SMSTemplates.appointmentReminder(appointment);
    return await this.send(sms);
  }

  /**
   * Send payment pending reminder
   * @param {Object} order - Order data
   * @returns {Promise<Object>} Send result
   */
  async sendPaymentPending(order) {
    const sms = SMSTemplates.paymentPending(order);
    return await this.send(sms);
  }

  /**
   * Send OTP verification code
   * @param {Object} otp - OTP data
   * @returns {Promise<Object>} Send result
   */
  async sendOTPVerification(otp) {
    const sms = SMSTemplates.otpVerification(otp);
    return await this.send({ ...sms, priority: 'high' });
  }

  /**
   * Send ready for pickup notification
   * @param {Object} order - Order data
   * @returns {Promise<Object>} Send result
   */
  async sendReadyForPickup(order) {
    const sms = SMSTemplates.readyForPickup(order);
    return await this.send(sms);
  }

  /**
   * Get SMS queue status
   * @returns {Array} Queued SMS messages
   */
  getQueue() {
    return [...this.queue];
  }

  /**
   * Clear SMS queue
   */
  clearQueue() {
    this.queue = [];
  }

  /**
   * Get SMS sending statistics
   * @returns {Object} Statistics
   */
  getStats() {
    return {
      queueLength: this.queue.length,
      maxLength: this.maxLength,
      apiEndpoint: this.apiEndpoint,
    };
  }
}

// Export singleton instance
export const smsService = new SMSService();

// Export templates for testing
export { SMSTemplates };
