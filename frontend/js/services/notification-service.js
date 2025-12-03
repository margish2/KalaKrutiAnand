/**
 * Notification Service
 * Unified service for coordinating email, SMS, and in-app notifications
 */

import { emailService } from './email-service.js';
import { smsService } from './sms-service.js';
import { Notify } from '../utils/notify.js';

// Notification preferences
const NotificationPreferences = {
  orderConfirmation: { email: true, sms: true, inApp: true },
  orderShipped: { email: true, sms: true, inApp: true },
  orderDelivered: { email: true, sms: true, inApp: true },
  orderCancelled: { email: true, sms: true, inApp: true },
  appointmentConfirmation: { email: true, sms: true, inApp: true },
  appointmentReminder: { email: false, sms: true, inApp: true },
  promotional: { email: true, sms: false, inApp: false },
  contactResponse: { email: true, sms: false, inApp: false },
};

// Notification Service Class
export class NotificationService {
  constructor() {
    this.emailService = emailService;
    this.smsService = smsService;
    this.preferences = { ...NotificationPreferences };
    this.history = [];
  }

  /**
   * Send order confirmation notifications
   * @param {Object} order - Order data
   * @param {Object} userPreferences - User's notification preferences
   * @returns {Promise<Object>} Send results
   */
  async notifyOrderConfirmation(order, userPreferences = {}) {
    const prefs = { ...this.preferences.orderConfirmation, ...userPreferences };
    const results = {};

    try {
      // In-app notification
      if (prefs.inApp) {
        Notify.success(`Order #${order.orderId} confirmed! Check your email for details.`);
      }

      // Email notification
      if (prefs.email && order.customerEmail) {
        results.email = await this.emailService.sendOrderConfirmation(order);
      }

      // SMS notification
      if (prefs.sms && order.customerPhone) {
        results.sms = await this.smsService.sendOrderConfirmation({
          ...order,
          phone: order.customerPhone,
        });
      }

      this.logNotification('orderConfirmation', order.orderId, results);
      return { success: true, results };
    } catch (error) {
      console.error('❌ Order confirmation notification failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send order shipped notifications
   * @param {Object} order - Order data with shipping info
   * @param {Object} userPreferences - User's notification preferences
   * @returns {Promise<Object>} Send results
   */
  async notifyOrderShipped(order, userPreferences = {}) {
    const prefs = { ...this.preferences.orderShipped, ...userPreferences };
    const results = {};

    try {
      // In-app notification
      if (prefs.inApp) {
        Notify.info(
          `Order #${order.orderId} has shipped! ${order.trackingNumber ? `Tracking: ${order.trackingNumber}` : ''}`
        );
      }

      // Email notification
      if (prefs.email && order.customerEmail) {
        results.email = await this.emailService.sendOrderShipped(order);
      }

      // SMS notification
      if (prefs.sms && order.customerPhone) {
        results.sms = await this.smsService.sendOrderShipped({
          ...order,
          phone: order.customerPhone,
        });
      }

      this.logNotification('orderShipped', order.orderId, results);
      return { success: true, results };
    } catch (error) {
      console.error('❌ Order shipped notification failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send order delivered notifications
   * @param {Object} order - Order data
   * @param {Object} userPreferences - User's notification preferences
   * @returns {Promise<Object>} Send results
   */
  async notifyOrderDelivered(order, userPreferences = {}) {
    const prefs = { ...this.preferences.orderDelivered, ...userPreferences };
    const results = {};

    try {
      // In-app notification
      if (prefs.inApp) {
        Notify.success(`Order #${order.orderId} delivered! Enjoy your purchase 🎉`);
      }

      // Email notification
      if (prefs.email && order.customerEmail) {
        results.email = await this.emailService.sendOrderDelivered(order);
      }

      // SMS notification
      if (prefs.sms && order.customerPhone) {
        results.sms = await this.smsService.sendOrderDelivered({
          ...order,
          phone: order.customerPhone,
        });
      }

      this.logNotification('orderDelivered', order.orderId, results);
      return { success: true, results };
    } catch (error) {
      console.error('❌ Order delivered notification failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send order cancelled notifications
   * @param {Object} order - Order data
   * @param {Object} userPreferences - User's notification preferences
   * @returns {Promise<Object>} Send results
   */
  async notifyOrderCancelled(order, userPreferences = {}) {
    const prefs = { ...this.preferences.orderCancelled, ...userPreferences };
    const results = {};

    try {
      // In-app notification
      if (prefs.inApp) {
        Notify.info(`Order #${order.orderId} cancelled. Refund will be processed in 5-7 days.`);
      }

      // Email notification
      if (prefs.email && order.customerEmail) {
        results.email = await this.emailService.sendOrderCancelled(order);
      }

      // SMS notification
      if (prefs.sms && order.customerPhone) {
        results.sms = await this.smsService.sendOrderCancelled({
          ...order,
          phone: order.customerPhone,
        });
      }

      this.logNotification('orderCancelled', order.orderId, results);
      return { success: true, results };
    } catch (error) {
      console.error('❌ Order cancelled notification failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send appointment confirmation notifications
   * @param {Object} appointment - Appointment data
   * @param {Object} userPreferences - User's notification preferences
   * @returns {Promise<Object>} Send results
   */
  async notifyAppointmentConfirmation(appointment, userPreferences = {}) {
    const prefs = { ...this.preferences.appointmentConfirmation, ...userPreferences };
    const results = {};

    try {
      // In-app notification
      if (prefs.inApp) {
        Notify.success(
          `Appointment confirmed for ${new Date(appointment.date).toLocaleDateString()} at ${appointment.time}`
        );
      }

      // Email notification
      if (prefs.email && appointment.customerEmail) {
        results.email = await this.emailService.sendAppointmentConfirmation(appointment);
      }

      // SMS notification
      if (prefs.sms && appointment.customerPhone) {
        results.sms = await this.smsService.sendAppointmentConfirmation({
          ...appointment,
          phone: appointment.customerPhone,
        });
      }

      this.logNotification('appointmentConfirmation', appointment.id, results);
      return { success: true, results };
    } catch (error) {
      console.error('❌ Appointment confirmation notification failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send contact form responses
   * @param {Object} contact - Contact form data
   * @returns {Promise<Object>} Send results
   */
  async notifyContactFormSubmission(contact) {
    const results = {};

    try {
      // In-app notification
      Notify.success('Thank you for contacting us! We will respond within 24-48 hours.');

      // Send auto-response to customer
      results.autoResponse = await this.emailService.sendContactAutoResponse(contact);

      // Notify admin
      results.adminNotification = await this.emailService.sendContactAdminNotification(contact);

      this.logNotification('contactForm', contact.email, results);
      return { success: true, results };
    } catch (error) {
      console.error('❌ Contact form notification failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send promotional notifications
   * @param {Object} promo - Promotional data
   * @param {Array} recipients - List of recipients
   * @returns {Promise<Object>} Send results
   */
  async notifyPromotional(promo, recipients) {
    const results = {
      sent: 0,
      failed: 0,
      errors: [],
    };

    try {
      for (const recipient of recipients) {
        // Only send email for promotional (not SMS to avoid spam)
        try {
          await this.emailService.sendPromotional({
            ...promo,
            to: recipient.email,
          });
          results.sent++;
        } catch (error) {
          results.failed++;
          results.errors.push({ recipient: recipient.email, error: error.message });
        }
      }

      this.logNotification('promotional', promo.subject, results);
      return { success: results.sent > 0, results };
    } catch (error) {
      console.error('❌ Promotional notification failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send OTP verification
   * @param {Object} otp - OTP data
   * @returns {Promise<Object>} Send result
   */
  async notifyOTPVerification(otp) {
    try {
      const result = await this.smsService.sendOTPVerification(otp);
      this.logNotification('otpVerification', otp.phone, result);
      return result;
    } catch (error) {
      console.error('❌ OTP notification failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update user notification preferences
   * @param {string} userId - User ID
   * @param {Object} preferences - New preferences
   */
  updatePreferences(userId, preferences) {
    // Store in localStorage for now
    // In production, this should be saved to backend
    const key = `notification_prefs_${userId}`;
    localStorage.setItem(key, JSON.stringify(preferences));
    console.log('✅ Notification preferences updated for user:', userId);
  }

  /**
   * Get user notification preferences
   * @param {string} userId - User ID
   * @returns {Object} User preferences
   */
  getPreferences(userId) {
    const key = `notification_prefs_${userId}`;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : this.preferences;
  }

  /**
   * Log notification event
   * @param {string} type - Notification type
   * @param {string} target - Target identifier
   * @param {Object} results - Send results
   */
  logNotification(type, target, results) {
    const logEntry = {
      type,
      target,
      results,
      timestamp: new Date().toISOString(),
    };

    this.history.push(logEntry);

    // Keep only last 100 entries
    if (this.history.length > 100) {
      this.history.shift();
    }

    console.log('📧 Notification logged:', logEntry);
  }

  /**
   * Get notification history
   * @param {number} limit - Number of entries to return
   * @returns {Array} Notification history
   */
  getHistory(limit = 10) {
    return this.history.slice(-limit);
  }

  // Clear notification history
  clearHistory() {
    this.history = [];
  }

  /**
   * Get service status
   * @returns {Object} Service status
   */
  getStatus() {
    return {
      email: {
        queue: this.emailService.getQueue().length,
        endpoint: this.emailService.apiEndpoint,
      },
      sms: {
        queue: this.smsService.getQueue().length,
        endpoint: this.smsService.apiEndpoint,
      },
      history: this.history.length,
    };
  }
}

// Export singleton instance
export const notificationService = new NotificationService();
