/**
 * Email Service
 * Handles email notifications for orders, confirmations, and communications
 * NOTE: This is a frontend interface. Actual email sending MUST happen on backend.
 */

import { Validator } from '../utils/validation.js';
import { Sanitizer } from '../utils/sanitizer.js';

// Email templates for different notification types
const EmailTemplates = {
  // Order confirmation email template
  orderConfirmation: (order) => ({
    subject: `Order Confirmation #${order.orderId}`,
    body: `
      <h2>Thank you for your order!</h2>
      <p>Dear ${Sanitizer.escapeHTML(order.customerName)},</p>
      <p>Your order has been confirmed and is being processed.</p>
      
      <h3>Order Details:</h3>
      <ul>
        <li><strong>Order ID:</strong> ${order.orderId}</li>
        <li><strong>Order Date:</strong> ${new Date(order.orderDate).toLocaleDateString()}</li>
        <li><strong>Total Amount:</strong> ₹${order.totalAmount}</li>
      </ul>
      
      <h3>Items:</h3>
      <ul>
        ${order.items
          .map(
            (item) => `
          <li>${Sanitizer.escapeHTML(item.name)} x ${item.quantity} - ₹${item.price}</li>
        `
          )
          .join('')}
      </ul>
      
      <h3>Shipping Address:</h3>
      <p>
        ${Sanitizer.escapeHTML(order.shippingAddress.name)}<br>
        ${Sanitizer.escapeHTML(order.shippingAddress.address)}<br>
        ${Sanitizer.escapeHTML(order.shippingAddress.city)}, ${Sanitizer.escapeHTML(order.shippingAddress.state)} ${order.shippingAddress.zipCode}<br>
        Phone: ${order.shippingAddress.phone}
      </p>
      
      <p>You will receive another email when your order ships.</p>
      <p>Thank you for shopping with KalaKruti Anand!</p>
    `,
    to: order.customerEmail,
  }),

  // Order shipped notification
  orderShipped: (order) => ({
    subject: `Your Order #${order.orderId} Has Shipped!`,
    body: `
      <h2>Your order is on its way!</h2>
      <p>Dear ${Sanitizer.escapeHTML(order.customerName)},</p>
      <p>Great news! Your order has been shipped and is on its way to you.</p>
      
      <h3>Shipping Details:</h3>
      <ul>
        <li><strong>Order ID:</strong> ${order.orderId}</li>
        <li><strong>Tracking Number:</strong> ${order.trackingNumber || 'N/A'}</li>
        <li><strong>Estimated Delivery:</strong> ${order.estimatedDelivery || 'TBD'}</li>
        <li><strong>Carrier:</strong> ${order.carrier || 'Standard Shipping'}</li>
      </ul>
      
      ${
        order.trackingUrl
          ? `
        <p><a href="${order.trackingUrl}" style="background: #9333ea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Track Your Order</a></p>
      `
          : ''
      }
      
      <p>If you have any questions, please contact our support team.</p>
      <p>Thank you for shopping with KalaKruti Anand!</p>
    `,
    to: order.customerEmail,
  }),

  // Order delivered notification
  orderDelivered: (order) => ({
    subject: `Your Order #${order.orderId} Has Been Delivered`,
    body: `
      <h2>Your order has been delivered!</h2>
      <p>Dear ${Sanitizer.escapeHTML(order.customerName)},</p>
      <p>Your order has been successfully delivered.</p>
      
      <h3>Order Details:</h3>
      <ul>
        <li><strong>Order ID:</strong> ${order.orderId}</li>
        <li><strong>Delivered On:</strong> ${new Date(order.deliveryDate).toLocaleDateString()}</li>
      </ul>
      
      <p>We hope you love your purchase! If you have any issues, please contact us within 7 days.</p>
      
      <p><a href="${window.location.origin}/account/orders/${order.orderId}" style="background: #9333ea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">View Order</a></p>
      
      <p>Thank you for shopping with KalaKruti Anand!</p>
    `,
    to: order.customerEmail,
  }),

  // Contact form auto-response
  contactAutoResponse: (contact) => ({
    subject: 'Thank You for Contacting KalaKruti Anand',
    body: `
      <h2>We received your message!</h2>
      <p>Dear ${Sanitizer.escapeHTML(contact.name)},</p>
      <p>Thank you for reaching out to us. We have received your message and will respond within 24-48 hours.</p>
      
      <h3>Your Message:</h3>
      <p><strong>Subject:</strong> ${Sanitizer.escapeHTML(contact.subject || 'General Inquiry')}</p>
      <p>${Sanitizer.escapeHTML(contact.message).replace(/\n/g, '<br>')}</p>
      
      <p>If you need immediate assistance, please call us at <a href="tel:+919876543210">+91 98765 43210</a>.</p>
      
      <p>Best regards,<br>KalaKruti Anand Team</p>
    `,
    to: contact.email,
  }),

  // Contact form notification to admin
  contactAdminNotification: (contact) => ({
    subject: `New Contact Form Submission from ${contact.name}`,
    body: `
      <h2>New Contact Form Submission</h2>
      
      <h3>Contact Information:</h3>
      <ul>
        <li><strong>Name:</strong> ${Sanitizer.escapeHTML(contact.name)}</li>
        <li><strong>Email:</strong> ${contact.email}</li>
        <li><strong>Phone:</strong> ${contact.phone || 'Not provided'}</li>
        <li><strong>Subject:</strong> ${Sanitizer.escapeHTML(contact.subject || 'General Inquiry')}</li>
        <li><strong>Submitted:</strong> ${new Date().toLocaleString()}</li>
      </ul>
      
      <h3>Message:</h3>
      <p>${Sanitizer.escapeHTML(contact.message).replace(/\n/g, '<br>')}</p>
      
      <p><a href="mailto:${contact.email}?subject=Re: ${encodeURIComponent(contact.subject || 'Your inquiry')}">Reply to ${contact.name}</a></p>
    `,
    to: import.meta.env?.VITE_ADMIN_EMAIL || 'admin@kalakrutianand.com',
  }),

  // Order cancellation notification
  orderCancelled: (order) => ({
    subject: `Order #${order.orderId} Has Been Cancelled`,
    body: `
      <h2>Order Cancellation Confirmation</h2>
      <p>Dear ${Sanitizer.escapeHTML(order.customerName)},</p>
      <p>Your order has been successfully cancelled as requested.</p>
      
      <h3>Cancelled Order Details:</h3>
      <ul>
        <li><strong>Order ID:</strong> ${order.orderId}</li>
        <li><strong>Cancellation Date:</strong> ${new Date().toLocaleDateString()}</li>
        <li><strong>Refund Amount:</strong> ₹${order.refundAmount || order.totalAmount}</li>
        <li><strong>Refund Method:</strong> ${order.refundMethod || 'Original payment method'}</li>
        <li><strong>Estimated Refund Time:</strong> 5-7 business days</li>
      </ul>
      
      ${
        order.cancellationReason
          ? `
        <p><strong>Reason:</strong> ${Sanitizer.escapeHTML(order.cancellationReason)}</p>
      `
          : ''
      }
      
      <p>If you did not request this cancellation or have questions, please contact us immediately.</p>
      <p>Thank you for shopping with KalaKruti Anand!</p>
    `,
    to: order.customerEmail,
  }),

  // Promotional/Newsletter email template
  promotional: (promo) => ({
    subject: promo.subject,
    body: `
      <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
        <h2>${Sanitizer.escapeHTML(promo.title)}</h2>
        ${promo.imageUrl ? `<img src="${promo.imageUrl}" alt="${promo.title}" style="max-width: 100%; height: auto;">` : ''}
        
        <div style="padding: 20px;">
          ${promo.content}
        </div>
        
        ${
          promo.ctaUrl
            ? `
          <p style="text-align: center;">
            <a href="${promo.ctaUrl}" style="background: #9333ea; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
              ${promo.ctaText || 'Shop Now'}
            </a>
          </p>
        `
            : ''
        }
        
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
        
        <p style="font-size: 12px; color: #6b7280; text-align: center;">
          You're receiving this email because you subscribed to KalaKruti Anand newsletter.
          <br>
          <a href="${window.location.origin}/unsubscribe?email=${encodeURIComponent(promo.to)}" style="color: #9333ea;">Unsubscribe</a>
        </p>
      </div>
    `,
    to: promo.to,
  }),

  // Appointment confirmation
  appointmentConfirmation: (appointment) => ({
    subject: `Appointment Confirmation - ${appointment.date}`,
    body: `
      <h2>Your appointment is confirmed!</h2>
      <p>Dear ${Sanitizer.escapeHTML(appointment.customerName)},</p>
      <p>Your appointment with KalaKruti Anand has been confirmed.</p>
      
      <h3>Appointment Details:</h3>
      <ul>
        <li><strong>Date:</strong> ${new Date(appointment.date).toLocaleDateString()}</li>
        <li><strong>Time:</strong> ${appointment.time}</li>
        <li><strong>Service:</strong> ${Sanitizer.escapeHTML(appointment.service)}</li>
        <li><strong>Location:</strong> ${appointment.location || 'Our Studio'}</li>
      </ul>
      
      ${
        appointment.notes
          ? `
        <p><strong>Notes:</strong> ${Sanitizer.escapeHTML(appointment.notes)}</p>
      `
          : ''
      }
      
      <p>Please arrive 10 minutes early. If you need to reschedule, contact us at least 24 hours in advance.</p>
      
      <p><a href="${window.location.origin}/appointments/cancel/${appointment.id}" style="color: #ef4444;">Cancel Appointment</a></p>
      
      <p>We look forward to seeing you!</p>
      <p>Best regards,<br>KalaKruti Anand Team</p>
    `,
    to: appointment.customerEmail,
  }),
};

// Email Service Class
export class EmailService {
  constructor() {
    this.apiEndpoint = import.meta.env?.VITE_EMAIL_API_ENDPOINT || '/api/email/send';
    this.queue = [];
    this.retryAttempts = 3;
  }

  /**
   * Send email (queues for backend processing)
   * @param {Object} emailData - Email data
   * @returns {Promise<Object>} Send result
   */
  async send(emailData) {
    // Validate email data
    if (!emailData.to || !Validator.isValidEmail(emailData.to)) {
      throw new Error('Invalid recipient email address');
    }

    if (!emailData.subject || emailData.subject.trim().length === 0) {
      throw new Error('Email subject is required');
    }

    if (!emailData.body || emailData.body.trim().length === 0) {
      throw new Error('Email body is required');
    }

    // Sanitize content
    const sanitizedEmail = {
      to: Sanitizer.cleanInput(emailData.to),
      subject: Sanitizer.cleanInput(emailData.subject),
      body: emailData.body, // HTML body - will be sanitized on backend
      from:
        emailData.from || import.meta.env?.VITE_DEFAULT_FROM_EMAIL || 'noreply@kalakrutianand.com',
      replyTo: emailData.replyTo || emailData.from,
      cc: emailData.cc || [],
      bcc: emailData.bcc || [],
      attachments: emailData.attachments || [],
    };

    // Queue email for sending
    this.queue.push(sanitizedEmail);

    // Send to backend API
    try {
      const response = await this.sendToBackend(sanitizedEmail);
      console.log('✅ Email sent successfully:', response);
      return { success: true, messageId: response.messageId };
    } catch (error) {
      console.error('❌ Email send failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send email via backend API
   * @param {Object} email - Email data
   * @returns {Promise<Object>} API response
   */
  async sendToBackend(email) {
    // NOTE: This requires backend implementation
    // For now, simulate the API call

    if (import.meta.env?.MODE === 'development') {
      console.log('📧 [DEV MODE] Email would be sent:', email);
      return { messageId: `dev-${Date.now()}`, status: 'queued' };
    }

    const response = await fetch(this.apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': sessionStorage.getItem('csrf_token'),
      },
      body: JSON.stringify(email),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to send email');
    }

    return await response.json();
  }

  /**
   * Send order confirmation email
   * @param {Object} order - Order data
   * @returns {Promise<Object>} Send result
   */
  async sendOrderConfirmation(order) {
    const email = EmailTemplates.orderConfirmation(order);
    return await this.send(email);
  }

  /**
   * Send order shipped notification
   * @param {Object} order - Order data with shipping info
   * @returns {Promise<Object>} Send result
   */
  async sendOrderShipped(order) {
    const email = EmailTemplates.orderShipped(order);
    return await this.send(email);
  }

  /**
   * Send order delivered notification
   * @param {Object} order - Order data with delivery info
   * @returns {Promise<Object>} Send result
   */
  async sendOrderDelivered(order) {
    const email = EmailTemplates.orderDelivered(order);
    return await this.send(email);
  }

  /**
   * Send order cancellation notification
   * @param {Object} order - Order data with cancellation info
   * @returns {Promise<Object>} Send result
   */
  async sendOrderCancelled(order) {
    const email = EmailTemplates.orderCancelled(order);
    return await this.send(email);
  }

  /**
   * Send contact form auto-response
   * @param {Object} contact - Contact form data
   * @returns {Promise<Object>} Send result
   */
  async sendContactAutoResponse(contact) {
    const email = EmailTemplates.contactAutoResponse(contact);
    return await this.send(email);
  }

  /**
   * Send contact form notification to admin
   * @param {Object} contact - Contact form data
   * @returns {Promise<Object>} Send result
   */
  async sendContactAdminNotification(contact) {
    const email = EmailTemplates.contactAdminNotification(contact);
    return await this.send(email);
  }

  /**
   * Send promotional email
   * @param {Object} promo - Promotional data
   * @returns {Promise<Object>} Send result
   */
  async sendPromotional(promo) {
    const email = EmailTemplates.promotional(promo);
    return await this.send(email);
  }

  /**
   * Send appointment confirmation
   * @param {Object} appointment - Appointment data
   * @returns {Promise<Object>} Send result
   */
  async sendAppointmentConfirmation(appointment) {
    const email = EmailTemplates.appointmentConfirmation(appointment);
    return await this.send(email);
  }

  /**
   * Get email queue status
   * @returns {Array} Queued emails
   */
  getQueue() {
    return [...this.queue];
  }

  //Clear email queue
  clearQueue() {
    this.queue = [];
  }
}

// Export singleton instance
export const emailService = new EmailService();

// Export templates for testing
export { EmailTemplates };
