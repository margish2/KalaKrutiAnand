# Security Implementation Guide

## Current Security Status: ⚠️ NEEDS ATTENTION

### Critical Issues

#### 1. **Payment Key Exposure** 🔴 CRITICAL

**Problem**: API keys in `config/payment.json` will be visible to anyone viewing page source.

**Solution**:

- Move ALL payment processing to backend server
- Never expose secret keys or publishable keys directly
- Backend should load keys from environment variables

```javascript
// ❌ NEVER DO THIS (current state)
const stripeKey = "pk_test_XXXXXXX"; // Visible in source code

// ✅ DO THIS INSTEAD
// Frontend: Just send order details
const response = await fetch('/api/create-payment', {
  method: 'POST',
  body: JSON.stringify({ amount, currency, items })
});

// Backend (Node.js): Process with secret key
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const paymentIntent = await stripe.paymentIntents.create({...});
```

#### 2. **No XSS Protection** 🟡 HIGH PRIORITY

**Problem**: User input can inject malicious scripts.

**Solution**: Sanitize all user inputs before displaying.

```javascript
// ❌ DANGEROUS (allows XSS)
element.innerHTML = userInput;

// ✅ SAFE
element.textContent = userInput;
// OR use DOMPurify library for HTML content
```

#### 3. **No Backend for Order Processing** 🔴 CRITICAL

**Problem**: Can't securely process orders without server.

**Solution**: Required backend endpoints:

- `POST /api/orders` - Create order, validate, save to database
- `POST /api/payments/create` - Initialize payment with gateway
- `POST /api/appointments` - Save appointment bookings
- `POST /api/contact` - Handle contact form submissions

---

## Security Checklist

### Frontend Security (Current Project)

#### Input Validation ✅ DONE

- [x] Email validation
- [x] Phone validation
- [x] Required field checks
- [x] Length validation

#### Need to Add:

- [ ] **Sanitize HTML output** - Prevent XSS attacks
- [ ] **CSRF tokens** - For form submissions
- [ ] **Rate limiting** - Prevent spam/abuse
- [ ] **HTTPS redirect** - Force secure connections
- [ ] **Content Security Policy** - Block unauthorized scripts

#### Code Hardening:

```javascript
// Add to js/utils/sanitizer.js
export const Sanitizer = {
  /**
   * Escape HTML to prevent XSS
   */
  escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  /**
   * Clean user input for display
   */
  cleanInput(input) {
    return String(input)
      .trim()
      .replace(/[<>]/g, '') // Remove angle brackets
      .slice(0, 1000); // Limit length
  },

  /**
   * Validate URL to prevent javascript: protocol
   */
  isSafeURL(url) {
    const pattern = /^(https?:\/\/|\/|#)/i;
    return pattern.test(url);
  },
};
```

### Backend Security (MUST BUILD)

#### Required Backend Stack:

**Option 1: Node.js + Express** (Recommended - JavaScript everywhere)

```bash
npm init -y
npm install express stripe razorpay helmet cors express-rate-limit
```

**Option 2: Python + Flask**

```bash
pip install flask stripe razorpay flask-cors flask-limiter
```

**Option 3: PHP + Laravel** (If you prefer PHP)

#### Backend Security Requirements:

1. **Environment Variables** - Store all secrets

   ```
   STRIPE_SECRET_KEY=sk_live_XXXXX
   RAZORPAY_KEY_SECRET=XXXXX
   DATABASE_URL=postgresql://...
   JWT_SECRET=random_string_here
   ```

2. **HTTPS Only** - Use Let's Encrypt (free)
3. **Rate Limiting** - 100 requests/15min per IP
4. **CORS** - Only allow your domain
5. **SQL Injection Prevention** - Use parameterized queries
6. **Password Hashing** - bcrypt with 10+ rounds
7. **Session Management** - HTTP-only secure cookies

---

## Payment Security (CRITICAL)

### Current Config Issues:

Your `config/payment.json` has test keys - this is OK for development but:

⚠️ **NEVER commit real keys to Git**
⚠️ **NEVER expose keys in frontend code**
⚠️ **ALWAYS process payments server-side**

### Proper Payment Flow:

```
User clicks "Pay Now"
    ↓
Frontend: Collect card/payment details
    ↓
Frontend → Backend: Send order details (NO card data)
    ↓
Backend: Create payment with Stripe/Razorpay using SECRET key
    ↓
Backend ← Payment Gateway: Payment confirmation
    ↓
Backend: Save order to database, send confirmation email
    ↓
Backend → Frontend: Success response
    ↓
Frontend: Show thank you page
```

### Implementation:

```javascript
// Frontend (checkout.js)
async processPayment(orderData) {
  const response = await fetch('/api/payments/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': this.getCSRFToken() // CSRF protection
    },
    body: JSON.stringify({
      amount: orderData.total,
      currency: 'USD',
      items: orderData.items,
      customer: orderData.customer
    })
  });

  if (response.ok) {
    const { clientSecret } = await response.json();
    // Initialize Stripe/Razorpay with client secret
    // Complete payment on their secure form
  }
}
```

```javascript
// Backend (server.js - Node.js example)
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

app.post('/api/payments/create', async (req, res) => {
  try {
    // Validate request
    if (!req.body.amount || req.body.amount < 100) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(req.body.amount * 100), // Convert to cents
      currency: req.body.currency || 'usd',
      metadata: {
        orderId: generateOrderId(),
        customerId: req.body.customer.id,
      },
    });

    // Save order to database
    await saveOrder({
      id: paymentIntent.metadata.orderId,
      amount: req.body.amount,
      status: 'pending',
      items: req.body.items,
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error('Payment error:', error);
    res.status(500).json({ error: 'Payment failed' });
  }
});
```

---

## HTTPS & Deployment

### Development (Current):

- HTTP is OK for `localhost` testing
- Use test API keys only

### Production (When going live):

1. **Get SSL Certificate** - Let's Encrypt (free) or Cloudflare
2. **Force HTTPS Redirect**:
   ```javascript
   if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
     location.href = 'https:' + window.location.href.substring(window.location.protocol.length);
   }
   ```
3. **Update Payment Keys** - Switch to live keys
4. **Enable HSTS Header** - Force HTTPS at server level

### Recommended Hosting:

- **Frontend**: Netlify, Vercel, or Cloudflare Pages (free HTTPS)
- **Backend**: Heroku, Railway, Render, or DigitalOcean
- **Database**: PostgreSQL on Railway/Render, or MongoDB Atlas

---

## Data Protection

### Customer Data:

- [ ] Encrypt sensitive data (measurements, addresses)
- [ ] Comply with privacy laws (GDPR if EU customers)
- [ ] Add privacy policy and terms of service
- [ ] Secure database with authentication
- [ ] Regular backups

### PCI Compliance:

- [ ] **NEVER store credit card numbers**
- [ ] Use Stripe/Razorpay tokens only
- [ ] Let payment gateways handle card data
- [ ] Display last 4 digits only (from gateway)

---

## Immediate Action Items

### Phase 1: Fix Critical Issues (Do Now)

1. ✅ Create sanitizer utility (see code above)
2. ✅ Add CSP headers
3. ✅ Remove payment keys from frontend
4. ✅ Add `.env` file for secrets (add to .gitignore)

### Phase 2: Build Backend (Before Launch)

1. Choose stack (Node.js recommended)
2. Create API endpoints for:
   - Order processing
   - Payment initialization
   - Appointment booking
   - Contact form
3. Set up database (PostgreSQL or MongoDB)
4. Implement authentication (JWT tokens)
5. Add email notifications (SendGrid/AWS SES)

### Phase 3: Production Hardening (Before Going Live)

1. Get SSL certificate
2. Set up monitoring (Sentry for errors)
3. Add logging (Winston/Bunyan)
4. Security audit (OWASP checklist)
5. Load testing
6. Backup strategy

---

## Framework Question Answered

### Do you need Vite/Angular/React?

**For Security: NO** - Your vanilla JavaScript is fine if you:

- Sanitize inputs properly
- Build a backend
- Use HTTPS
- Follow best practices above

**Consider frameworks IF:**

- Team prefers them
- Need complex state management
- Want built-in routing
- Scaling to huge application

**For your size project (small e-commerce), vanilla JS + backend is perfect.**

### If you want a build tool:

**Vite** (lightweight, fast):

```bash
npm create vite@latest
# Benefits: Code minification, environment variables, dev server
# NOT required, but nice to have
```

---

## Testing Security

### Manual Checks:

1. Try entering `<script>alert('XSS')</script>` in forms
2. Check if payment keys visible in browser DevTools
3. Test without HTTPS (should redirect)
4. Submit forms rapidly (should rate limit)

### Tools:

- **OWASP ZAP** - Free security scanner
- **Burp Suite** - Request interceptor
- **npm audit** - Check dependencies (if using Node.js)

---

## Questions to Answer:

1. **Which backend language do you prefer?** (Node.js/Python/PHP)
2. **Where do you plan to host?** (Shared hosting/Cloud/VPS)
3. **Do you have a database preference?** (MySQL/PostgreSQL/MongoDB)
4. **Budget for hosting?** (Free tier/Paid)

I can help you build the secure backend once you decide on the stack!

---

## Summary

✅ **Keep your current vanilla JS frontend** - It's fine!  
🔴 **Build a backend ASAP** - Required for security  
⚠️ **Add input sanitization** - Prevent XSS  
🔐 **Use HTTPS in production** - Essential  
💳 **Never expose payment keys** - Server-side only

**Security = Backend + HTTPS + Input Sanitization + Best Practices**

NOT: Security = Framework Choice
