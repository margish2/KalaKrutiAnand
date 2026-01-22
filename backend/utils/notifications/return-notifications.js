/**
 * Return Notifications Service
 * Handles email and SMS notifications for return requests
 */

const nodemailer = require('nodemailer');
const twilio = require('twilio');

// Email configuration
const emailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// SMS configuration (Twilio)
const twilioClient =
  process.env.TWILIO_ACCOUNT_SID &&
  process.env.TWILIO_AUTH_TOKEN &&
  process.env.TWILIO_ACCOUNT_SID.startsWith('AC')
    ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
    : null;

const TWILIO_PHONE = process.env.TWILIO_PHONE_NUMBER;

// Send return request submitted notification
async function notifyReturnSubmitted(returnRequest, customerInfo) {
  try {
    // Email notification
    await sendEmail({
      to: customerInfo.email,
      subject: `Return Request Submitted - RMA ${returnRequest.rmaNumber}`,
      html: getReturnSubmittedEmailTemplate(returnRequest, customerInfo),
    });

    // SMS notification
    if (customerInfo.phone) {
      await sendSMS({
        to: customerInfo.phone,
        message: `Your return request ${returnRequest.rmaNumber} has been submitted. We'll review it within 24-48 hours.`,
      });
    }

    // Notify admin team
    await notifyAdminNewReturn(returnRequest);

    console.log(`✅ Notifications sent for return submission: ${returnRequest.rmaNumber}`);
  } catch (error) {
    console.error('❌ Error sending return submission notifications:', error);
  }
}

// Send return approved notification
async function notifyReturnApproved(returnRequest, customerInfo) {
  try {
    await sendEmail({
      to: customerInfo.email,
      subject: `Return Approved - RMA ${returnRequest.rmaNumber}`,
      html: getReturnApprovedEmailTemplate(returnRequest, customerInfo),
    });

    if (customerInfo.phone) {
      await sendSMS({
        to: customerInfo.phone,
        message: `Great news! Your return request ${returnRequest.rmaNumber} has been approved. Please ship the items using the provided label.`,
      });
    }

    console.log(`✅ Approval notifications sent: ${returnRequest.rmaNumber}`);
  } catch (error) {
    console.error('❌ Error sending approval notifications:', error);
  }
}

// Send return rejected notification
async function notifyReturnRejected(returnRequest, customerInfo, reason) {
  try {
    await sendEmail({
      to: customerInfo.email,
      subject: `Return Request Update - RMA ${returnRequest.rmaNumber}`,
      html: getReturnRejectedEmailTemplate(returnRequest, customerInfo, reason),
    });

    if (customerInfo.phone) {
      await sendSMS({
        to: customerInfo.phone,
        message: `Your return request ${returnRequest.rmaNumber} could not be approved. Please check your email for details.`,
      });
    }

    console.log(`✅ Rejection notifications sent: ${returnRequest.rmaNumber}`);
  } catch (error) {
    console.error('❌ Error sending rejection notifications:', error);
  }
}

// Send return shipped notification
async function notifyReturnShipped(returnRequest, customerInfo, trackingNumber) {
  try {
    await sendEmail({
      to: customerInfo.email,
      subject: `Return Shipment Confirmed - RMA ${returnRequest.rmaNumber}`,
      html: getReturnShippedEmailTemplate(returnRequest, customerInfo, trackingNumber),
    });

    if (customerInfo.phone) {
      await sendSMS({
        to: customerInfo.phone,
        message: `Your return shipment for ${returnRequest.rmaNumber} has been confirmed. Tracking: ${trackingNumber}`,
      });
    }

    console.log(`✅ Shipment notifications sent: ${returnRequest.rmaNumber}`);
  } catch (error) {
    console.error('❌ Error sending shipment notifications:', error);
  }
}

// Send return received notification
async function notifyReturnReceived(returnRequest, customerInfo) {
  try {
    await sendEmail({
      to: customerInfo.email,
      subject: `Return Received - RMA ${returnRequest.rmaNumber}`,
      html: getReturnReceivedEmailTemplate(returnRequest, customerInfo),
    });

    if (customerInfo.phone) {
      await sendSMS({
        to: customerInfo.phone,
        message: `We've received your return ${returnRequest.rmaNumber}. Your refund will be processed within 3-5 business days.`,
      });
    }

    console.log(`✅ Received notifications sent: ${returnRequest.rmaNumber}`);
  } catch (error) {
    console.error('❌ Error sending received notifications:', error);
  }
}

// Send refund processed notification
async function notifyRefundProcessed(returnRequest, customerInfo) {
  try {
    await sendEmail({
      to: customerInfo.email,
      subject: `Refund Processed - RMA ${returnRequest.rmaNumber}`,
      html: getRefundProcessedEmailTemplate(returnRequest, customerInfo),
    });

    if (customerInfo.phone) {
      await sendSMS({
        to: customerInfo.phone,
        message: `Your refund of ₹${returnRequest.refundAmount.toFixed(2)} for ${returnRequest.rmaNumber} has been processed. Please allow 5-7 business days for it to reflect.`,
      });
    }

    console.log(`✅ Refund notifications sent: ${returnRequest.rmaNumber}`);
  } catch (error) {
    console.error('❌ Error sending refund notifications:', error);
  }
}

// Notify admin team about new return
async function notifyAdminNewReturn(returnRequest) {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@kalakrutianand.com';

  try {
    await sendEmail({
      to: adminEmail,
      subject: `New Return Request - ${returnRequest.rmaNumber}`,
      html: getAdminReturnNotificationTemplate(returnRequest),
    });
  } catch (error) {
    console.error('❌ Error sending admin notification:', error);
  }
}

// Send email
async function sendEmail({ to, subject, html }) {
  if (!process.env.SMTP_USER) {
    console.log(`📧 Email would be sent to ${to}: ${subject}`);
    return;
  }

  const mailOptions = {
    from: `"KalaKruti Anand" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
  };

  await emailTransporter.sendMail(mailOptions);
}

// Send SMS
async function sendSMS({ to, message }) {
  if (!twilioClient) {
    console.log(`📱 SMS would be sent to ${to}: ${message}`);
    return;
  }

  await twilioClient.messages.create({
    body: message,
    from: TWILIO_PHONE,
    to,
  });
}

// ============= EMAIL TEMPLATES =============

function getReturnSubmittedEmailTemplate(returnRequest, customerInfo) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #007bff; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .rma-box { background-color: white; padding: 15px; border: 2px solid #007bff; margin: 20px 0; text-align: center; }
        .rma-number { font-size: 24px; font-weight: bold; color: #007bff; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
        .button { display: inline-block; padding: 12px 24px; background-color: #007bff; color: white; text-decoration: none; border-radius: 4px; margin: 10px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Return Request Received</h1>
        </div>
        <div class="content">
          <p>Dear ${customerInfo.name || 'Customer'},</p>
          
          <p>We have received your return request for Order <strong>${returnRequest.orderId}</strong>.</p>
          
          <div class="rma-box">
            <p>Your RMA Number:</p>
            <p class="rma-number">${returnRequest.rmaNumber}</p>
          </div>
          
          <p><strong>Return Details:</strong></p>
          <ul>
            <li>Items: ${returnRequest.items.length} item(s)</li>
            <li>Reason: ${formatReason(returnRequest.reason)}</li>
            <li>Refund Amount: ₹${returnRequest.refundAmount.toFixed(2)}</li>
          </ul>
          
          <p>We will review your request within 24-48 hours and notify you once it's approved.</p>
          
          <p style="text-align: center;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/pages/my-returns.html" class="button">
              Track Your Return
            </a>
          </p>
          
          <p>If you have any questions, please don't hesitate to contact us.</p>
          
          <p>Best regards,<br>KalaKruti Anand Team</p>
        </div>
        <div class="footer">
          <p>&copy; 2026 KalaKruti Anand. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function getReturnApprovedEmailTemplate(returnRequest, customerInfo) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #28a745; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .success-icon { font-size: 48px; text-align: center; margin: 20px 0; }
        .info-box { background-color: white; padding: 15px; border-left: 4px solid #28a745; margin: 20px 0; }
        .button { display: inline-block; padding: 12px 24px; background-color: #28a745; color: white; text-decoration: none; border-radius: 4px; margin: 10px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Return Approved</h1>
        </div>
        <div class="content">
          <div class="success-icon">🎉</div>
          
          <p>Dear ${customerInfo.name || 'Customer'},</p>
          
          <p>Great news! Your return request <strong>${returnRequest.rmaNumber}</strong> has been approved.</p>
          
          <div class="info-box">
            <p><strong>Next Steps:</strong></p>
            <ol>
              <li>Pack the item(s) securely in the original packaging if possible</li>
              <li>Download and print the return shipping label</li>
              <li>Drop off the package at the nearest shipping location</li>
              <li>Keep the tracking number for your records</li>
            </ol>
          </div>
          
          <p><strong>Return Details:</strong></p>
          <ul>
            <li>RMA Number: ${returnRequest.rmaNumber}</li>
            <li>Order ID: ${returnRequest.orderId}</li>
            <li>Refund Amount: ₹${returnRequest.refundAmount.toFixed(2)}</li>
          </ul>
          
          <p style="text-align: center;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/pages/my-returns.html" class="button">
              View Return Details
            </a>
          </p>
          
          <p>Once we receive and inspect your return, we'll process your refund within 3-5 business days.</p>
          
          <p>Best regards,<br>KalaKruti Anand Team</p>
        </div>
        <div class="footer">
          <p>&copy; 2026 KalaKruti Anand. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function getReturnRejectedEmailTemplate(returnRequest, customerInfo, reason) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #dc3545; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .warning-box { background-color: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0; }
        .button { display: inline-block; padding: 12px 24px; background-color: #007bff; color: white; text-decoration: none; border-radius: 4px; margin: 10px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Return Request Update</h1>
        </div>
        <div class="content">
          <p>Dear ${customerInfo.name || 'Customer'},</p>
          
          <p>We have reviewed your return request <strong>${returnRequest.rmaNumber}</strong> for Order <strong>${returnRequest.orderId}</strong>.</p>
          
          <div class="warning-box">
            <p><strong>Unfortunately, we cannot approve this return request at this time.</strong></p>
            <p><strong>Reason:</strong> ${reason || returnRequest.adminNotes}</p>
          </div>
          
          <p>If you believe this decision was made in error or have additional information to share, please contact our customer support team.</p>
          
          <p style="text-align: center;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/contact" class="button">
              Contact Support
            </a>
          </p>
          
          <p>We apologize for any inconvenience.</p>
          
          <p>Best regards,<br>KalaKruti Anand Team</p>
        </div>
        <div class="footer">
          <p>&copy; 2026 KalaKruti Anand. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function getReturnShippedEmailTemplate(returnRequest, customerInfo, trackingNumber) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #6f42c1; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .tracking-box { background-color: white; padding: 15px; border: 2px dashed #6f42c1; margin: 20px 0; text-align: center; }
        .tracking-number { font-size: 20px; font-weight: bold; color: #6f42c1; font-family: monospace; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📦 Return Shipment Confirmed</h1>
        </div>
        <div class="content">
          <p>Dear ${customerInfo.name || 'Customer'},</p>
          
          <p>We've confirmed that your return shipment for <strong>${returnRequest.rmaNumber}</strong> is on its way to us.</p>
          
          <div class="tracking-box">
            <p>Tracking Number:</p>
            <p class="tracking-number">${trackingNumber}</p>
          </div>
          
          <p>You can track your shipment using the tracking number above. We'll notify you once we receive the package.</p>
          
          <p><strong>Estimated Delivery:</strong> 3-7 business days</p>
          
          <p>Once we receive and inspect your return, we'll process your refund of ₹${returnRequest.refundAmount.toFixed(2)}.</p>
          
          <p>Best regards,<br>KalaKruti Anand Team</p>
        </div>
        <div class="footer">
          <p>&copy; 2026 KalaKruti Anand. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function getReturnReceivedEmailTemplate(returnRequest, customerInfo) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #20c997; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .info-box { background-color: white; padding: 15px; border-left: 4px solid #20c997; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Return Received</h1>
        </div>
        <div class="content">
          <p>Dear ${customerInfo.name || 'Customer'},</p>
          
          <p>Good news! We have received your return for <strong>${returnRequest.rmaNumber}</strong>.</p>
          
          <div class="info-box">
            <p><strong>What's Next?</strong></p>
            <p>Our team will inspect the returned item(s) and process your refund within <strong>3-5 business days</strong>.</p>
          </div>
          
          <p><strong>Refund Details:</strong></p>
          <ul>
            <li>Amount: ₹${returnRequest.refundAmount.toFixed(2)}</li>
            <li>Method: ${formatRefundMethod(returnRequest.refundMethod)}</li>
            <li>Processing Time: 3-5 business days</li>
          </ul>
          
          <p>You'll receive another notification once the refund has been processed.</p>
          
          <p>Thank you for your patience!</p>
          
          <p>Best regards,<br>KalaKruti Anand Team</p>
        </div>
        <div class="footer">
          <p>&copy; 2026 KalaKruti Anand. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function getRefundProcessedEmailTemplate(returnRequest, customerInfo) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #28a745; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .success-icon { font-size: 64px; text-align: center; margin: 20px 0; }
        .amount-box { background-color: white; padding: 20px; border: 2px solid #28a745; margin: 20px 0; text-align: center; }
        .amount { font-size: 32px; font-weight: bold; color: #28a745; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>💰 Refund Processed</h1>
        </div>
        <div class="content">
          <div class="success-icon">🎉</div>
          
          <p>Dear ${customerInfo.name || 'Customer'},</p>
          
          <p>Your refund for return <strong>${returnRequest.rmaNumber}</strong> has been successfully processed!</p>
          
          <div class="amount-box">
            <p>Refund Amount</p>
            <p class="amount">₹${returnRequest.refundAmount.toFixed(2)}</p>
          </div>
          
          <p><strong>Refund Details:</strong></p>
          <ul>
            <li>RMA Number: ${returnRequest.rmaNumber}</li>
            <li>Order ID: ${returnRequest.orderId}</li>
            <li>Refund Method: ${formatRefundMethod(returnRequest.refundMethod)}</li>
            <li>Transaction ID: ${returnRequest.refundTransactionId || 'N/A'}</li>
          </ul>
          
          <p><strong>Please allow 5-7 business days for the refund to reflect in your account.</strong></p>
          
          <p>If you have any questions about this refund, please contact our customer support team.</p>
          
          <p>Thank you for shopping with KalaKruti Anand!</p>
          
          <p>Best regards,<br>KalaKruti Anand Team</p>
        </div>
        <div class="footer">
          <p>&copy; 2026 KalaKruti Anand. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function getAdminReturnNotificationTemplate(returnRequest) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #ffc107; color: #333; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .alert-box { background-color: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0; }
        .button { display: inline-block; padding: 12px 24px; background-color: #007bff; color: white; text-decoration: none; border-radius: 4px; margin: 10px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⚠️ New Return Request</h1>
        </div>
        <div class="content">
          <div class="alert-box">
            <p><strong>Action Required:</strong> A new return request needs your review.</p>
          </div>
          
          <p><strong>Return Details:</strong></p>
          <ul>
            <li>RMA Number: ${returnRequest.rmaNumber}</li>
            <li>Order ID: ${returnRequest.orderId}</li>
            <li>User ID: ${returnRequest.userId}</li>
            <li>Reason: ${formatReason(returnRequest.reason)}</li>
            <li>Items: ${returnRequest.items.length} item(s)</li>
            <li>Refund Amount: ₹${returnRequest.refundAmount.toFixed(2)}</li>
          </ul>
          
          ${returnRequest.comments ? `<p><strong>Customer Comments:</strong><br>${returnRequest.comments}</p>` : ''}
          
          <p style="text-align: center;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/admin.html#returns" class="button">
              Review in Admin Panel
            </a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// Helper functions
function formatReason(reason) {
  return reason
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function formatRefundMethod(method) {
  const methods = {
    original_payment: 'Original Payment Method',
    bank_transfer: 'Bank Account Transfer',
    store_credit: 'Store Credit',
  };
  return methods[method] || method;
}

module.exports = {
  notifyReturnSubmitted,
  notifyReturnApproved,
  notifyReturnRejected,
  notifyReturnShipped,
  notifyReturnReceived,
  notifyRefundProcessed,
  notifyAdminNewReturn,
};
