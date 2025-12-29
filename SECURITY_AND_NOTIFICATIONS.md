# Security, Privacy & Notifications

## Security Implementation

### HTTPS Enforcement

**Production Requirements:**

- All traffic MUST use HTTPS
- HTTP requests automatically redirected to HTTPS
- HSTS (HTTP Strict Transport Security) enabled with 1-year max-age
- Secure cookies with `secure` and `httpOnly` flags

**Configuration:**

```javascript
// Helmet security headers
app.use(
  helmet({
    hsts: {
      maxAge: 31536000, // 1 year
      includeSubDomains: true,
      preload: true,
    },
  })
);
```

### Content Security Policy (CSP)

Implemented via Helmet.js to prevent XSS attacks:

```javascript
contentSecurityPolicy: {
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", "data:", "https:"],
    connectSrc: ["'self'"],
    fontSrc: ["'self'"],
    objectSrc: ["'none'"],
    mediaSrc: ["'self'"],
    frameSrc: ["'none'"]
  }
}
```

### Rate Limiting

Protection against brute force and DDoS attacks:

- **General API**: 100 requests per 15 minutes per IP
- **Sensitive endpoints**: 5 requests per 15 minutes per IP
- Returns 429 status code when limit exceeded

### Secure Cookies

All cookies set with secure flags:

- `httpOnly`: Prevents JavaScript access
- `secure`: HTTPS only (production)
- `sameSite: 'strict'`: CSRF protection
- Signed with secret key

### Payment Security (PCI Compliance)

**Requirements:**

- Never store full credit card numbers
- Use payment processor tokenization (Stripe/Razorpay)
- All payment data encrypted in transit (TLS 1.2+)
- PCI DSS compliance through payment gateway
- Annual security audits required for production

**Implementation:**

- Payment processing delegated to PCI-compliant third parties
- Only store payment method tokens and last 4 digits
- Transaction logs retained for 7 years (tax compliance)

## Privacy & Compliance

### GDPR/CCPA Compliance

#### Cookie Consent Banner

Displayed on first visit:

- Necessary cookies (always enabled)
- Analytics cookies (opt-in)
- Marketing cookies (opt-in)
- Preference cookies (opt-in)

**Implementation:** `frontend/js/utils/consent-manager.js`

#### Data Subject Rights

**Subject Access Request (SAR):**

```
GET /api/privacy/data-export
Headers: x-user-id, x-user-email
```

Returns all user data:

- Profile information
- Order history
- Consent records
- Preferences

**Right to be Forgotten:**

```
DELETE /api/privacy/delete-account
Body: { confirmEmail, reason }
```

- 30-day grace period
- Personal data anonymized
- Legal retention data marked separately
- Confirmation email sent

**Consent Management:**

```
POST /api/privacy/consent
GET /api/privacy/consent/:email
POST /api/privacy/unsubscribe
```

### Data Retention Policy

| Data Type       | Retention Period        | Reason              |
| --------------- | ----------------------- | ------------------- |
| Order data      | 7 years                 | Tax compliance      |
| Personal data   | Until deletion request  | GDPR requirement    |
| Analytics       | 26 months               | Industry standard   |
| Marketing data  | Until consent withdrawn | GDPR requirement    |
| Payment records | 7 years                 | PCI DSS requirement |
| Support tickets | 3 years                 | Business need       |
| Consent logs    | Lifetime (audit trail)  | Legal requirement   |

### Privacy by Design

- Minimal data collection
- Pseudonymization where possible
- Regular data audits
- Encryption at rest and in transit
- Access controls and logging

## Authentication Middleware (`backend/middleware/auth.js`)

The system now includes comprehensive security features:

#### **Authentication**

- `authenticate()` - Requires valid user authentication
- `optionalAuth()` - Allows both authenticated and guest access
- `requireAdmin()` - Restricts access to admin users only

#### **Authorization**

- `verifyOrderOwnership()` - Ensures users can only access their own orders
- `verifyGuestOrder()` - Allows order tracking with email verification (no login required)

### Protected Endpoints

| Endpoint                              | Access Level | Description                                      |
| ------------------------------------- | ------------ | ------------------------------------------------ |
| `GET /api/orders`                     | Admin Only   | List all orders                                  |
| `GET /api/orders/stats`               | Admin Only   | Order statistics                                 |
| `GET /api/orders/customer/:id`        | User + Admin | Customer's orders (users can only see their own) |
| `GET /api/orders/:id`                 | User + Admin | Single order (ownership verified)                |
| `GET /api/orders/number/:orderNumber` | **Guest**    | Track order with email verification              |
| `POST /api/orders`                    | Public       | Create new order                                 |
| `PUT /api/orders/:id`                 | Admin Only   | Update order                                     |
| `PATCH /api/orders/:id/status`        | Admin Only   | Update order status                              |
| `PATCH /api/orders/:id/tracking`      | Admin Only   | Add tracking info                                |
| `POST /api/orders/:id/cancel`         | User + Admin | Cancel order (ownership verified)                |

### Testing Authentication

**For development/testing, use these headers:**

```bash
# Customer authentication
-H "x-user-id: customer123"
-H "x-user-email: customer@email.com"
-H "x-user-role: customer"

# Admin authentication
-H "x-user-id: admin001"
-H "x-user-email: admin@kalakruti.com"
-H "x-user-role: admin"
```

**Guest order tracking (no headers needed):**

```bash
GET /api/orders/number/KA-251222-5981?email=priya.sharma@email.com
```

### Production Implementation

⚠️ **Before deploying to production:**

1. **Replace Mock Authentication**
   - Implement JWT token verification
   - Add session management
   - Integrate with your authentication system

2. **Update `authenticate()` middleware:**

```javascript
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};
```

## Notifications System

### Implementation (`backend/services/notifications.js`)

Automatic notifications are triggered on order status changes:

#### **Notification Types:**

- ✅ Order Placed (pending)
- ✅ Order Confirmed (confirmed)
- ✅ Order Processing (processing)
- ✅ Order Shipped (shipped) - includes tracking info
- ✅ Order Delivered (delivered)
- ✅ Order Cancelled (cancelled)

#### **Channels:**

- **Email**: HTML templates with order details
- **SMS**: Short text messages for quick updates

### Current Implementation

**Console Logging (Development)**

- Notifications are logged to console
- Templates are fully populated
- No actual emails/SMS sent

### Production Setup

#### **Email Integration (Example: SendGrid)**

```javascript
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

async function sendEmail(to, subject, body) {
  const msg = {
    to,
    from: 'orders@kalakrutianand.com',
    subject,
    html: body,
  };

  await sgMail.send(msg);
}
```

#### **SMS Integration (Example: Twilio)**

```javascript
const twilio = require('twilio');
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

async function sendSMS(phone, message) {
  await client.messages.create({
    to: phone,
    from: process.env.TWILIO_PHONE,
    body: message,
  });
}
```

### Testing Notifications

**Trigger a notification by updating order status:**

```bash
# Update order status (triggers notification)
PATCH /api/orders/{orderId}/status
Headers: x-user-role: admin
Body: {
  "status": "shipped",
  "message": "Package dispatched via BlueDart",
  "updatedBy": "admin"
}

# Check console for notification output
```

### Email Templates

Templates support these placeholders:

- `{customerName}` - Customer's name
- `{orderNumber}` - Order number (e.g., KA-251222-5981)
- `{total}` - Order total amount
- `{status}` - Current order status
- `{trackingNumber}` - Shipping tracking number
- `{carrier}` - Shipping carrier name
- `{estimatedDelivery}` - Estimated delivery date
- `{items}` - Formatted list of order items
- `{trackingLink}` - Link to track order
- `{reason}` - Cancellation reason

### Configuration

**Environment variables needed for production:**

```env
# Email Service
SENDGRID_API_KEY=your_sendgrid_api_key
EMAIL_FROM=orders@kalakrutianand.com

# SMS Service
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE=+1234567890

# App
FRONTEND_URL=https://kalakrutianand.com
```

## Security Best Practices

1. ✅ **Implemented**: Guest order tracking with email verification
2. ✅ **Implemented**: Ownership verification for user orders
3. ✅ **Implemented**: Admin-only access for sensitive operations
4. ⚠️ **TODO**: Replace mock auth with JWT/session tokens
5. ⚠️ **TODO**: Add rate limiting to prevent abuse
6. ⚠️ **TODO**: Implement HTTPS in production
7. ⚠️ **TODO**: Add CSRF protection
8. ⚠️ **TODO**: Sanitize user inputs
9. ⚠️ **TODO**: Add audit logging for admin actions

## Next Steps

### For Production Deployment:

1. **Authentication**
   - [ ] Implement JWT token generation on login
   - [ ] Add token refresh mechanism
   - [ ] Store user sessions securely

2. **Notifications**
   - [ ] Sign up for SendGrid/Mailgun
   - [ ] Sign up for Twilio/AWS SNS
   - [ ] Configure email templates in service
   - [ ] Test notification delivery

3. **Security Hardening**
   - [ ] Add rate limiting (express-rate-limit)
   - [ ] Implement CORS properly
   - [ ] Add input validation/sanitization
   - [ ] Set up HTTPS with SSL certificates
   - [ ] Add security headers (helmet.js)

4. **Monitoring**
   - [ ] Add logging (Winston, Bunyan)
   - [ ] Set up error tracking (Sentry)
   - [ ] Monitor notification delivery rates
   - [ ] Track failed authentication attempts
