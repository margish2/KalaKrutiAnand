/**
 * Notification Service
 * Handles email and SMS notifications for order updates
 */

// Notification templates
const templates = {
  orderPlaced: {
    subject: 'Order Confirmation - {orderNumber}',
    email: `
      <h2>Thank You for Your Order!</h2>
      <p>Hi {customerName},</p>
      <p>Your order has been successfully placed and is being processed.</p>
      
      <h3>Order Details</h3>
      <p><strong>Order Number:</strong> {orderNumber}</p>
      <p><strong>Total Amount:</strong> ₹{total}</p>
      <p><strong>Status:</strong> {status}</p>
      
      <h3>Items Ordered:</h3>
      {items}
      
      <p>You can track your order anytime at: <a href="{trackingLink}">{trackingLink}</a></p>
      
      <p>Thank you for shopping with KalaKruti Anand!</p>
    `,
    sms: 'Your order {orderNumber} has been placed successfully. Total: ₹{total}. Track at: {trackingLink}',
  },

  orderConfirmed: {
    subject: 'Order Confirmed - {orderNumber}',
    email: `
      <h2>Order Confirmed!</h2>
      <p>Hi {customerName},</p>
      <p>Great news! Your order has been confirmed and is now being prepared.</p>
      
      <p><strong>Order Number:</strong> {orderNumber}</p>
      <p><strong>Status:</strong> {status}</p>
      
      <p>Track your order: <a href="{trackingLink}">{trackingLink}</a></p>
    `,
    sms: 'Your order {orderNumber} has been confirmed! We are preparing your items for shipment.',
  },

  orderProcessing: {
    subject: 'Order Processing - {orderNumber}',
    email: `
      <h2>Your Order is Being Processed</h2>
      <p>Hi {customerName},</p>
      <p>Your order is currently being processed and will be shipped soon.</p>
      
      <p><strong>Order Number:</strong> {orderNumber}</p>
      <p><strong>Status:</strong> {status}</p>
      
      <p>Track your order: <a href="{trackingLink}">{trackingLink}</a></p>
    `,
    sms: 'Your order {orderNumber} is being processed and will ship soon.',
  },

  orderShipped: {
    subject: 'Order Shipped - {orderNumber}',
    email: `
      <h2>Your Order Has Been Shipped!</h2>
      <p>Hi {customerName},</p>
      <p>Exciting news! Your order is on its way.</p>
      
      <p><strong>Order Number:</strong> {orderNumber}</p>
      <p><strong>Tracking Number:</strong> {trackingNumber}</p>
      <p><strong>Carrier:</strong> {carrier}</p>
      <p><strong>Estimated Delivery:</strong> {estimatedDelivery}</p>
      
      <p>Track your shipment: <a href="{trackingLink}">{trackingLink}</a></p>
    `,
    sms: 'Your order {orderNumber} has shipped! Tracking: {trackingNumber}. Estimated delivery: {estimatedDelivery}',
  },

  orderDelivered: {
    subject: 'Order Delivered - {orderNumber}',
    email: `
      <h2>Order Delivered!</h2>
      <p>Hi {customerName},</p>
      <p>Your order has been delivered successfully.</p>
      
      <p><strong>Order Number:</strong> {orderNumber}</p>
      <p>We hope you love your purchase!</p>
      
      <p>Thank you for shopping with KalaKruti Anand!</p>
    `,
    sms: 'Your order {orderNumber} has been delivered! Enjoy your purchase. Thank you!',
  },

  orderCancelled: {
    subject: 'Order Cancelled - {orderNumber}',
    email: `
      <h2>Order Cancelled</h2>
      <p>Hi {customerName},</p>
      <p>Your order has been cancelled.</p>
      
      <p><strong>Order Number:</strong> {orderNumber}</p>
      <p><strong>Reason:</strong> {reason}</p>
      
      <p>If you have any questions, please contact us.</p>
    `,
    sms: 'Your order {orderNumber} has been cancelled. Contact us if you have any questions.',
  },

  paymentVerified: {
    subject: 'Payment Received - Order in Process - {orderNumber}',
    email: `
      <h2>Payment Received!</h2>
      <p>Hi {customerName},</p>
      <p>Great news! We have received and verified your Zelle payment.</p>
      
      <h3>Order Details</h3>
      <p><strong>Order Number:</strong> {orderNumber}</p>
      <p><strong>Transaction ID:</strong> {zelleTransactionId}</p>
      <p><strong>Amount Paid:</strong> ₹{total}</p>
      <p><strong>Status:</strong> Order in Process</p>
      
      <h3>What's Next?</h3>
      <p>Your custom Chaniya Choli is now being crafted with care. Please note:</p>
      <ul>
        <li><strong>Expected Wait Time:</strong> 2-3 months</li>
        <li>Each piece is handcrafted to perfection</li>
        <li>We'll keep you updated on the progress</li>
      </ul>
      
      <h3>Need Help or Have Questions?</h3>
      <p>Book a consultation with our team: <a href="{consultationLink}" style="color: #d4006a; font-weight: bold;">Schedule Appointment</a></p>
      
      <p>Track your order: <a href="{trackingLink}">{trackingLink}</a></p>
      
      <p>Thank you for choosing KalaKruti Anand!</p>
      <p style="color: #666; font-size: 12px;">For support, contact us at support@kalakrutianand.com</p>
    `,
    sms: 'Payment received for order {orderNumber}! Your custom piece is now in process. Expected wait: 2-3 months. Track: {trackingLink}',
  },
};

/**
 * Replace placeholders in template
 * @param {string} template - Template string
 * @param {Object} data - Data to replace placeholders
 * @returns {string} Processed template
 */
function replacePlaceholders(template, data) {
  return template.replace(/{(\w+)}/g, (match, key) => {
    return data[key] || match;
  });
}

/**
 * Format items for email
 * @param {Array} items - Order items
 * @returns {string} HTML formatted items
 */
function formatItems(items) {
  return items
    .map(
      (item) =>
        `<div style="padding: 10px; border-bottom: 1px solid #eee;">
      <strong>${item.name}</strong><br>
      SKU: ${item.sku} | Qty: ${item.quantity} | ₹${item.price}
    </div>`
    )
    .join('');
}

/**
 * Send email notification
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} body - Email body (HTML)
 */
async function sendEmail(to, subject, body) {
  // In production, integrate with email service (SendGrid, AWS SES, etc.)
  console.log('📧 EMAIL NOTIFICATION');
  console.log('To:', to);
  console.log('Subject:', subject);
  console.log('Body:', body);
  console.log('---');

  // TODO: Integrate with actual email service
  // Example with nodemailer:
  // const transporter = nodemailer.createTransport({ ... });
  // await transporter.sendMail({ from, to, subject, html: body });

  return { success: true, message: 'Email queued for sending' };
}

/**
 * Send SMS notification
 * @param {string} phone - Recipient phone number
 * @param {string} message - SMS message
 */
async function sendSMS(phone, message) {
  // In production, integrate with SMS service (Twilio, AWS SNS, etc.)
  console.log('📱 SMS NOTIFICATION');
  console.log('To:', phone);
  console.log('Message:', message);
  console.log('---');

  // TODO: Integrate with actual SMS service
  // Example with Twilio:
  // const client = twilio(accountSid, authToken);
  // await client.messages.create({ to: phone, from: twilioPhone, body: message });

  return { success: true, message: 'SMS queued for sending' };
}

/**
 * Send order notification
 * @param {Object} order - Order object
 * @param {string} eventType - Event type (orderPlaced, orderShipped, etc.)
 */
async function sendOrderNotification(order, eventType) {
  const template = templates[eventType];

  if (!template) {
    console.error(`Unknown event type: ${eventType}`);
    return;
  }

  // Prepare data for templates
  const trackingLink = `http://localhost:3000/?track=${order.orderNumber}`;
  const consultationLink =
    process.env.CONSULTATION_BOOKING_URL || 'http://localhost:8080/video-consultation.html';
  const data = {
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    orderNumber: order.orderNumber,
    total: order.total.toLocaleString('en-IN'),
    status: order.status,
    trackingNumber: order.trackingNumber || 'N/A',
    carrier: order.carrier || 'N/A',
    estimatedDelivery: order.estimatedDelivery
      ? new Date(order.estimatedDelivery).toLocaleDateString()
      : 'TBD',
    items: formatItems(order.items),
    trackingLink,
    consultationLink,
    zelleTransactionId: order.zelleTransactionId || 'N/A',
    reason: order.cancelReason || 'N/A',
  };

  // Send email
  const subject = replacePlaceholders(template.subject, data);
  const emailBody = replacePlaceholders(template.email, data);
  await sendEmail(order.customerEmail, subject, emailBody);

  // Send SMS if phone number is available
  if (order.customerPhone) {
    const smsBody = replacePlaceholders(template.sms, data);
    await sendSMS(order.customerPhone, smsBody);
  }
}

/**
 * Notify on order status change
 * @param {Object} order - Order object
 * @param {string} oldStatus - Previous status
 * @param {string} newStatus - New status
 */
async function notifyOrderStatusChange(order, oldStatus, newStatus) {
  const eventMap = {
    pending: 'orderPlaced',
    confirmed: 'orderConfirmed',
    processing: 'orderProcessing',
    shipped: 'orderShipped',
    delivered: 'orderDelivered',
    cancelled: 'orderCancelled',
    payment_verified: 'paymentVerified',
  };

  const eventType = eventMap[newStatus];

  if (eventType) {
    await sendOrderNotification(order, eventType);
  }
}

module.exports = {
  sendOrderNotification,
  notifyOrderStatusChange,
  sendEmail,
  sendSMS,
};
