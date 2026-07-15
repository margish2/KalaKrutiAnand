/**
 * Security Configuration Module
 * Central security settings and constants
 */

export const SecurityConfig = {
  // Content Security Policy
  csp: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", 'https://js.stripe.com', 'https://checkout.razorpay.com'],
    styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    fontSrc: ["'self'", 'https://fonts.gstatic.com'],
    imgSrc: ["'self'", 'data:', 'https:'],
    connectSrc: [
      "'self'",
      'https://api.stripe.com',
      'https://api.razorpay.com',
      'https://api.yourbackend.com', // Replace with actual backend
    ],
    frameSrc: ['https://js.stripe.com', 'https://api.razorpay.com'],
    objectSrc: ["'none'"],
    upgradeInsecureRequests: true,
  },

  // Rate Limiting
  rateLimit: {
    // Maximum requests per window
    maxRequests: {
      login: 5, // 5 attempts
      checkout: 50, // 50 checkouts (increased for testing)
      contact: 3, // 3 contact form submissions
      general: 100, // 100 general requests
    },
    // Time window in milliseconds
    windowMs: {
      login: 15 * 60 * 1000, // 15 minutes
      checkout: 60 * 60 * 1000, // 1 hour
      contact: 60 * 60 * 1000, // 1 hour
      general: 15 * 60 * 1000, // 15 minutes
    },
  },

  // Password Requirements
  password: {
    minLength: 8,
    maxLength: 128,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    specialChars: '!@#$%^&*()_+-=[]{}|;:,.<>?',
  },

  // Session Management
  session: {
    timeout: 30 * 60 * 1000, // 30 minutes
    renewThreshold: 5 * 60 * 1000, // Renew if < 5 minutes left
    secure: true, // HTTPS only in production
    sameSite: 'strict', // CSRF protection
  },

  // File Upload (for future use)
  upload: {
    maxFileSize: 5 * 1024 * 1024, // 5 MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
  },

  // Input Validation
  validation: {
    maxInputLength: {
      name: 100,
      email: 254, // RFC 5321
      phone: 20,
      address: 500,
      message: 5000,
      general: 1000,
    },
  },

  // CSRF Token
  csrf: {
    tokenLength: 32,
    tokenExpiry: 60 * 60 * 1000, // 1 hour
  },

  // Encryption (for future backend use)
  encryption: {
    algorithm: 'aes-256-gcm',
    keyLength: 32,
    ivLength: 16,
  },
};

/**
 * Security Headers for HTTP responses
 * These should be implemented on the backend server
 */
export const SecurityHeaders = {
  'X-Frame-Options': 'DENY', // Prevent clickjacking
  'X-Content-Type-Options': 'nosniff', // Prevent MIME sniffing
  'X-XSS-Protection': '1; mode=block', // Enable XSS filter
  'Referrer-Policy': 'strict-origin-when-cross-origin', // Limit referrer info
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()', // Disable unused features
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload', // Force HTTPS
};

/**
 * Allowed domains for CORS (backend use)
 */
export const AllowedOrigins = [
  'http://localhost:8000', // Development
  'http://localhost:3000', // Development
  'https://kalakrutianand.com', // Production - update with actual domain
  'https://www.kalakrutianand.com', // Production - update with actual domain
];

/**
 * Check if running in production
 */
export const isProduction = () => {
  return (
    window.location.protocol === 'https:' &&
    !window.location.hostname.includes('localhost') &&
    !window.location.hostname.includes('127.0.0.1')
  );
};

/**
 * Enforce HTTPS in production
 */
export const enforceHTTPS = () => {
  if (isProduction() && window.location.protocol !== 'https:') {
    window.location.href = window.location.href.replace('http:', 'https:');
  }
};

export default SecurityConfig;
