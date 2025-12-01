# Notification System Documentation

**Last Updated**: December 1, 2025  
**Issue**: #6 - Notifications and Communications  
**Status**: ✅ Frontend Complete | ⚠️ Backend Integration Pending

## Overview

The KalaKruti Anand notification system provides a comprehensive solution for communicating with customers through multiple channels:

- **Email Notifications**: Order confirmations, status updates, contact responses
- **SMS Notifications**: Real-time order updates, OTP verification, appointment reminders
- **In-App Notifications**: Toast notifications for immediate feedback

## Architecture

```
Frontend (Implemented)
├── services/
│   ├── email-service.js       # Email template generation and API calls
│   ├── sms-service.js          # SMS template generation and API calls
│   └── notification-service.js # Unified notification coordinator
├── modules/
│   ├── contact.js             # Contact form with notification integration
│   └── checkout.js            # Order processing with notification integration
└── utils/
    └── notify.js              # In-app toast notifications

Backend (Required - Not Implemented)
├── /api/email/send            # Email sending endpoint
├── /api/sms/send              # SMS sending endpoint
└── Environment variables      # Provider credentials and configuration
```

## Features Implemented

### ✅ Email Notifications

**Order Lifecycle:**

- Order Confirmation
- Order Shipped (with tracking)
- Order Delivered
- Order Cancelled (with refund info)

**Customer Support:**

- Contact Form Auto-Response
- Admin Notification on Contact Submission

**Marketing:**

- Promotional Emails
- Newsletter Campaigns

**Appointments:**

- Appointment Confirmation
- Appointment Reminders

### ✅ SMS Notifications

**Order Updates:**

- Order Confirmation
- Order Shipped
- Out for Delivery
- Delivered
- Order Cancelled

**Security:**

- OTP Verification Codes

**Appointments:**

- Appointment Confirmation
- Appointment Reminders (24h before)

**Other:**

- Ready for Pickup Notification
- Payment Pending Reminder

### ✅ In-App Notifications

Toast notifications for immediate user feedback:

- Success messages (green)
- Error messages (red)
- Info messages (blue)
- Warning messages (orange)

## Usage Examples

### Sending Order Confirmation

```javascript
import { notificationService } from './js/services/notification-service.js';

// After successful order processing
const orderData = {
  orderId: 'ORD-20251201-001',
  customerName: 'Priya Sharma',
  customerEmail: 'priya@example.com',
  customerPhone: '+919876543210',
  totalAmount: 2499,
  orderDate: new Date().toISOString(),
  items: [{ name: 'Chaniya Choli Set', quantity: 1, price: 2499 }],
  shippingAddress: {
    name: 'Priya Sharma',
    address: '123 Main Street',
    city: 'Ahmedabad',
    state: 'Gujarat',
    zipCode: '380001',
    phone: '+919876543210',
  },
};

// Send all configured notifications (email + SMS + in-app)
await notificationService.notifyOrderConfirmation(orderData);
```

### Sending Contact Form Response

```javascript
import { notificationService } from './js/services/notification-service.js';

const contactData = {
  name: 'Rajesh Kumar',
  email: 'rajesh@example.com',
  phone: '+919876543210',
  subject: 'Product Inquiry',
  message: 'I would like to know more about custom designs...',
};

// Sends auto-response to customer AND notification to admin
await notificationService.notifyContactFormSubmission(contactData);
```

### Sending Order Status Updates

```javascript
// Order shipped
await notificationService.notifyOrderShipped({
  orderId: 'ORD-20251201-001',
  customerEmail: 'customer@example.com',
  customerPhone: '+919876543210',
  trackingNumber: 'TRK123456789',
  estimatedDelivery: '2025-12-05',
  carrier: 'Blue Dart',
  trackingUrl: 'https://example.com/track/TRK123456789',
});

// Order delivered
await notificationService.notifyOrderDelivered({
  orderId: 'ORD-20251201-001',
  customerEmail: 'customer@example.com',
  customerPhone: '+919876543210',
  deliveryDate: new Date().toISOString(),
});
```

### Sending Promotional Emails

```javascript
const promo = {
  subject: 'Navratri Sale - 30% Off!',
  title: 'Celebrate Navratri with Special Discounts',
  content: `
    <p>Get ready for Navratri with our exclusive collection!</p>
    <p>Enjoy <strong>30% OFF</strong> on all Chaniya Choli sets.</p>
    <p>Limited time offer - Shop now!</p>
  `,
  imageUrl: 'https://kalakrutianand.com/images/navratri-sale.jpg',
  ctaUrl: 'https://kalakrutianand.com/products?sale=navratri',
  ctaText: 'Shop Navratri Collection',
};

const recipients = [{ email: 'customer1@example.com' }, { email: 'customer2@example.com' }];

await notificationService.notifyPromotional(promo, recipients);
```

### Customizing Notification Preferences

```javascript
// Update user preferences
notificationService.updatePreferences('user_123', {
  orderConfirmation: { email: true, sms: true, inApp: true },
  orderShipped: { email: true, sms: false, inApp: true },
  promotional: { email: true, sms: false, inApp: false },
});

// Get user preferences
const prefs = notificationService.getPreferences('user_123');
console.log(prefs);
```

## Email Templates

All email templates are responsive HTML with inline CSS for maximum compatibility.

### Template Features:

- **Responsive Design**: Works on desktop and mobile
- **Branded Header**: KalaKruti Anand branding
- **Clear CTAs**: Action buttons for tracking, viewing orders
- **Unsubscribe Links**: GDPR compliant (promotional emails)
- **XSS Protection**: All user content is sanitized

### Available Templates:

1. Order Confirmation
2. Order Shipped
3. Order Delivered
4. Order Cancelled
5. Contact Auto-Response
6. Contact Admin Notification
7. Promotional Email
8. Appointment Confirmation

## SMS Templates

SMS messages are limited to 160 characters per message. Templates are optimized for brevity while maintaining clarity.

### Template Features:

- **Under 160 characters**: Single SMS length
- **Clear Actions**: Short links, phone numbers
- **Brand Identity**: "KalaKruti Anand:" prefix
- **Order IDs**: Easy reference

### Available Templates:

1. Order Confirmation
2. Order Shipped
3. Out for Delivery
4. Order Delivered
5. Order Cancelled
6. Appointment Confirmation
7. Appointment Reminder
8. OTP Verification
9. Ready for Pickup
10. Payment Pending

## Backend Integration

### Required API Endpoints

#### 1. Email Sending Endpoint

```javascript
POST /api/email/send

Request Body:
{
  "to": "customer@example.com",
  "subject": "Order Confirmation",
  "body": "<html>...</html>",
  "from": "noreply@kalakrutianand.com",
  "replyTo": "support@kalakrutianand.com"
}

Response:
{
  "success": true,
  "messageId": "msg_abc123",
  "status": "queued"
}
```

#### 2. SMS Sending Endpoint

```javascript
POST /api/sms/send

Request Body:
{
  "to": "+919876543210",
  "message": "Your order has shipped!",
  "from": "KALAANAND",
  "priority": "normal"
}

Response:
{
  "success": true,
  "messageId": "sms_xyz789",
  "status": "sent"
}
```

### Email Provider Options

#### SendGrid (Recommended)

```bash
npm install @sendgrid/mail
```

```javascript
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.EMAIL_API_KEY);

const msg = {
  to: 'customer@example.com',
  from: 'noreply@kalakrutianand.com',
  subject: 'Order Confirmation',
  html: '<html>...</html>',
};

await sgMail.send(msg);
```

#### Mailgun

```bash
npm install mailgun-js
```

```javascript
const mailgun = require('mailgun-js')({
  apiKey: process.env.MAILGUN_API_KEY,
  domain: process.env.MAILGUN_DOMAIN,
});

const data = {
  from: 'KalaKruti Anand <noreply@kalakrutianand.com>',
  to: 'customer@example.com',
  subject: 'Order Confirmation',
  html: '<html>...</html>',
};

await mailgun.messages().send(data);
```

#### AWS SES

```bash
npm install @aws-sdk/client-ses
```

```javascript
const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses');

const client = new SESClient({ region: process.env.AWS_SES_REGION });

const params = {
  Source: 'noreply@kalakrutianand.com',
  Destination: { ToAddresses: ['customer@example.com'] },
  Message: {
    Subject: { Data: 'Order Confirmation' },
    Body: { Html: { Data: '<html>...</html>' } },
  },
};

await client.send(new SendEmailCommand(params));
```

### SMS Provider Options

#### Twilio (International)

```bash
npm install twilio
```

```javascript
const twilio = require('twilio');
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

await client.messages.create({
  body: 'Your order has shipped!',
  from: process.env.TWILIO_PHONE_NUMBER,
  to: '+919876543210',
});
```

#### MSG91 (India - Recommended for Indian customers)

```bash
npm install msg91-node
```

```javascript
const MSG91 = require('msg91-node');

const msg91 = new MSG91(process.env.MSG91_AUTH_KEY);

await msg91.sendSMS({
  sender: 'KALAANAND',
  route: 4,
  country: 91,
  sms: [
    {
      message: 'Your order has shipped!',
      to: ['9876543210'],
    },
  ],
});
```

#### AWS SNS

```bash
npm install @aws-sdk/client-sns
```

```javascript
const { SNSClient, PublishCommand } = require('@aws-sdk/client-sns');

const client = new SNSClient({ region: process.env.AWS_SNS_REGION });

const params = {
  Message: 'Your order has shipped!',
  PhoneNumber: '+919876543210',
};

await client.send(new PublishCommand(params));
```

## Environment Variables

Add these to your `.env` file:

```bash
# Email Configuration
EMAIL_SERVICE=sendgrid
EMAIL_API_KEY=SG.XXXXXXXXXXXXXXXX
EMAIL_FROM=noreply@kalakrutianand.com
EMAIL_FROM_NAME=KalaKruti Anand
EMAIL_ADMIN=info@kalakrutianand.com

# SMS Configuration
SMS_SERVICE=twilio
TWILIO_ACCOUNT_SID=ACXXXXXXXXXXXXXXXX
TWILIO_AUTH_TOKEN=XXXXXXXXXXXXXXXX
TWILIO_PHONE_NUMBER=+15555551234
SMS_SENDER_ID=KALAANAND

# Notification Settings
NOTIFICATION_EMAIL_ENABLED=true
NOTIFICATION_SMS_ENABLED=true
NOTIFICATION_IN_APP_ENABLED=true
```

## Testing

### Development Mode

In development, notifications are logged to console instead of sent:

```javascript
// js/services/email-service.js
if (process.env.NODE_ENV === 'development') {
  console.log('📧 [DEV MODE] Email would be sent:', email);
  return { messageId: `dev-${Date.now()}`, status: 'queued' };
}
```

### Testing Email Templates

```javascript
import { EmailTemplates } from './js/services/email-service.js';

// Generate test email HTML
const testOrder = {
  orderId: 'TEST-001',
  customerName: 'Test User',
  customerEmail: 'test@example.com',
  totalAmount: 1000,
  orderDate: new Date().toISOString(),
  items: [{ name: 'Test Product', quantity: 1, price: 1000 }],
  shippingAddress: {
    name: 'Test User',
    address: '123 Test St',
    city: 'Test City',
    state: 'Test State',
    zipCode: '123456',
    phone: '+911234567890',
  },
};

const email = EmailTemplates.orderConfirmation(testOrder);
console.log(email.body); // Copy and paste into email testing tool
```

### Testing SMS Templates

```javascript
import { SMSTemplates } from './js/services/sms-service.js';

const testOrder = {
  orderId: 'TEST-001',
  phone: '+919876543210',
  totalAmount: 1000,
  trackingNumber: 'TRK123456789',
};

const sms = SMSTemplates.orderShipped(testOrder);
console.log(sms.message); // Check message length and content
console.log('Length:', sms.message.length); // Should be <= 160
```

## Security Considerations

### XSS Prevention

- All user input is sanitized before including in templates
- Email body HTML is escaped using `Sanitizer.escapeHTML()`
- SMS messages use `Sanitizer.cleanInput()`

### Rate Limiting

- Contact form: 3 submissions per hour per email
- Checkout: 10 attempts per hour per email
- OTP: 5 attempts per 15 minutes per phone

### CSRF Protection

- All API calls include CSRF tokens
- Tokens stored in sessionStorage, not localStorage

### Data Privacy

- Notification history kept in memory only (not persisted)
- Email/SMS queues cleared after sending
- User preferences stored in localStorage (backend should persist)

## Best Practices

### Email Best Practices

1. **Subject Lines**: Keep under 50 characters
2. **Preheader Text**: Add for better open rates
3. **Mobile First**: Test on mobile devices
4. **Plain Text Fallback**: Include text version for compatibility
5. **Unsubscribe Link**: Required for promotional emails (GDPR)
6. **Brand Consistency**: Use company colors and logo

### SMS Best Practices

1. **Be Concise**: Stay under 160 characters
2. **Clear Sender ID**: Use "KALAANAND" (10 chars max)
3. **Include Order ID**: For easy reference
4. **Action Links**: Use short URLs
5. **Opt-Out Option**: Include unsubscribe instructions
6. **Timing**: Send between 9 AM - 8 PM local time

### Notification Timing

- **Order Confirmation**: Immediately after order placed
- **Order Shipped**: When tracking number generated
- **Out for Delivery**: Same day as delivery
- **Appointment Reminder**: 24 hours before appointment
- **Promotional**: Tuesday-Thursday 10 AM - 2 PM (best open rates)

## Monitoring & Analytics

### Notification Metrics to Track

- Email open rates
- Email click-through rates
- SMS delivery rates
- Notification failure rates
- User preference changes
- Unsubscribe rates

### Logging

```javascript
// Get notification history
const history = notificationService.getHistory(10);
console.log(history);

// Get service status
const status = notificationService.getStatus();
console.log(status);
// {
//   email: { queue: 0, endpoint: '/api/email/send' },
//   sms: { queue: 0, endpoint: '/api/sms/send' },
//   history: 15
// }
```

## Cost Optimization

### Email Costs (Approximate)

- **SendGrid**: $14.95/month (40,000 emails)
- **Mailgun**: $35/month (50,000 emails)
- **AWS SES**: $0.10 per 1,000 emails

### SMS Costs (Approximate - India)

- **Twilio**: ₹0.60 per SMS
- **MSG91**: ₹0.15 per SMS
- **AWS SNS**: $0.00645 per SMS

### Optimization Tips

1. **Batch Promotional Emails**: Send in off-peak hours
2. **Consolidate Notifications**: Don't send multiple emails/SMS for same order
3. **User Preferences**: Respect opt-out to reduce costs
4. **Transactional Only SMS**: Reserve SMS for critical updates
5. **Email Templates**: Pre-generate HTML to reduce processing time

## Troubleshooting

### Common Issues

#### Emails Not Sending

```bash
# Check backend logs
# Verify API key is correct
# Check SendGrid/provider dashboard
# Verify email addresses are valid
# Check spam folder
```

#### SMS Not Delivering

```bash
# Verify phone number format: +91XXXXXXXXXX
# Check SMS provider balance
# Verify sender ID is approved
# Check recipient has not opted out
# Check country regulations (India requires DLT registration)
```

#### Rate Limiting Too Strict

```javascript
// Adjust in js/utils/security-config.js
rateLimit: {
  contact: {
    maxRequests: 5, // Increase from 3
    windowMs: 3600000 // 1 hour
  }
}
```

## Future Enhancements

- [ ] WhatsApp Business API integration
- [ ] Push notifications for mobile app
- [ ] Notification templates in admin panel
- [ ] A/B testing for email content
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Scheduled notifications
- [ ] Notification preferences UI for customers

## Support

For issues or questions:

- **Email**: dev@kalakrutianand.com
- **Documentation**: `/docs/NOTIFICATIONS.md`
- **GitHub Issues**: https://github.com/margish2/KalaKrutiAnand/issues

---

**Note**: Backend implementation is required for actual email/SMS delivery. Current frontend code simulates API calls in development mode.
