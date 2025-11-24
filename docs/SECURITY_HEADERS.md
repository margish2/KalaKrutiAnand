# HTTP Security Headers Implementation Guide

This document provides guidance on implementing essential HTTP security headers for the KalaKruti Anand application.

## Required Security Headers

### 1. Content Security Policy (CSP)

**Purpose**: Prevent XSS attacks by controlling resource loading

**Frontend Implementation** (Already Added):
```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' https://js.stripe.com https://checkout.razorpay.com; 
               style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; 
               font-src 'self' https://fonts.gstatic.com; 
               img-src 'self' data: https:; 
               connect-src 'self' https://api.stripe.com https://api.razorpay.com; 
               frame-src https://js.stripe.com https://api.razorpay.com;" />
```

**Backend Implementation** (Express.js example):
```javascript
app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' https://js.stripe.com https://checkout.razorpay.com"
  );
  next();
});
```

### 2. X-Frame-Options

**Purpose**: Prevent clickjacking attacks

**Value**: `DENY` or `SAMEORIGIN`

```javascript
res.setHeader('X-Frame-Options', 'DENY');
```

### 3. X-Content-Type-Options

**Purpose**: Prevent MIME-sniffing attacks

**Value**: `nosniff`

```javascript
res.setHeader('X-Content-Type-Options', 'nosniff');
```

### 4. X-XSS-Protection

**Purpose**: Enable browser XSS filter (legacy browsers)

**Value**: `1; mode=block`

```javascript
res.setHeader('X-XSS-Protection', '1; mode=block');
```

### 5. Strict-Transport-Security (HSTS)

**Purpose**: Force HTTPS connections

**Value**: `max-age=31536000; includeSubDomains; preload`

```javascript
// Only in production with HTTPS
if (process.env.NODE_ENV === 'production') {
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
}
```

### 6. Referrer-Policy

**Purpose**: Control referrer information sent to other sites

**Value**: `strict-origin-when-cross-origin`

```javascript
res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
```

### 7. Permissions-Policy

**Purpose**: Control which browser features can be used

**Value**: Disable unused features

```javascript
res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
```

## Complete Express.js Middleware

```javascript
// security-headers.js
const securityHeaders = (req, res, next) => {
  // Content Security Policy
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; " +
    "script-src 'self' https://js.stripe.com https://checkout.razorpay.com; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "font-src 'self' https://fonts.gstatic.com; " +
    "img-src 'self' data: https:; " +
    "connect-src 'self' https://api.stripe.com https://api.razorpay.com; " +
    "frame-src https://js.stripe.com https://api.razorpay.com; " +
    "object-src 'none'; " +
    "upgrade-insecure-requests"
  );

  // Clickjacking protection
  res.setHeader('X-Frame-Options', 'DENY');

  // MIME-sniffing protection
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // XSS protection for legacy browsers
  res.setHeader('X-XSS-Protection', '1; mode=block');

  // Referrer policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Feature policy
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

  // HSTS (HTTPS only - production)
  if (process.env.NODE_ENV === 'production') {
    res.setHeader(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains; preload'
    );
  }

  // Remove powered-by header
  res.removeHeader('X-Powered-By');

  next();
};

module.exports = securityHeaders;
```

## Using the Middleware

```javascript
const express = require('express');
const securityHeaders = require('./middleware/security-headers');

const app = express();

// Apply security headers to all routes
app.use(securityHeaders);

// Your other middleware and routes...
```

## Alternative: Using Helmet Package

For easier implementation, use the [Helmet](https://helmetjs.github.io/) package:

```bash
npm install helmet
```

```javascript
const helmet = require('helmet');

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://js.stripe.com', 'https://checkout.razorpay.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", 'https://api.stripe.com', 'https://api.razorpay.com'],
        frameSrc: ['https://js.stripe.com', 'https://api.razorpay.com'],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  })
);
```

## Nginx Configuration

If using Nginx as a reverse proxy:

```nginx
# In your server block
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;

# HTTPS only
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;

# Content Security Policy
add_header Content-Security-Policy "default-src 'self'; script-src 'self' https://js.stripe.com" always;
```

## Testing Security Headers

Use these tools to test your headers:

1. **SecurityHeaders.com**: https://securityheaders.com
2. **Mozilla Observatory**: https://observatory.mozilla.org
3. **Chrome DevTools**: Network tab → Response Headers
4. **curl command**:
   ```bash
   curl -I https://yoursite.com
   ```

## Production Checklist

- [ ] All security headers implemented
- [ ] CSP tested and no console errors
- [ ] HSTS enabled (HTTPS only)
- [ ] Headers tested with security scanners
- [ ] HTTPS certificate installed and valid
- [ ] Redirect HTTP to HTTPS
- [ ] No sensitive data in headers or responses
- [ ] Remove server version information
- [ ] Enable CORS only for trusted domains

## References

- [OWASP Secure Headers Project](https://owasp.org/www-project-secure-headers/)
- [MDN HTTP Headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers)
- [Helmet.js Documentation](https://helmetjs.github.io/)
