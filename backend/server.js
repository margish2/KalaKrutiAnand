/**
 * KalaKruti Anand Backend API Server
 * Main entry point for the backend application
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
require('dotenv').config();

// Global error handlers
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

console.log('📦 Loading routes...');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const inventoryRoutes = require('./routes/inventory');
const orderRoutes = require('./routes/orders');
const seedRoutes = require('./routes/seed');
const privacyRoutes = require('./routes/privacy');
const analyticsRoutes = require('./routes/analytics');
const appointmentsRoutes = require('./routes/appointments');
const newsletterRoutes = require('./routes/newsletter');
const { initSignalingServer } = require('./signaling/signaling-server');
console.log('✅ Routes loaded successfully');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// ==================== MIDDLEWARE ====================

// Security headers with helmet
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
      },
    },
    hsts: {
      maxAge: 31536000, // 1 year
      includeSubDomains: true,
      preload: true,
    },
    noSniff: true,
    xssFilter: true,
    hidePoweredBy: true,
  })
);

// Rate limiting to prevent brute force and DDoS
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: 'Too many requests, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting to all API routes
app.use('/api/', limiter);

// Stricter rate limiting for authentication-sensitive endpoints
const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    error: 'Too many attempts, please try again later.',
  },
});

// Enable CORS for frontend
app.use(
  cors({
    origin: [process.env.FRONTEND_URL || 'http://localhost:3000', 'http://localhost:8080'],
    credentials: true,
  })
);

// Parse cookies with secure settings
app.use(cookieParser(process.env.COOKIE_SECRET || 'kalakruti-secret-key'));

// Parse JSON bodies
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ==================== ROUTES ====================

// Health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'KalaKruti Anand API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// API routes
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/seed', seedRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/newsletter', newsletterRoutes);

// Apply strict rate limiting to privacy endpoints (sensitive operations)
app.use('/api/privacy', strictLimiter, privacyRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path,
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error('Error:', error);
  res.status(500).json({
    success: false,
    error: error.message || 'Internal server error',
  });
});

// ==================== START SERVER ====================

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('====================================');
  console.log('  KalaKruti Anand Backend API');
  console.log('====================================');
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 API URL: http://localhost:${PORT}`);
  console.log(`🏥 Health: http://localhost:${PORT}/health`);
  console.log('');
  console.log('Available endpoints:');
  console.log('  - GET    /api/products');
  console.log('  - POST   /api/products');
  console.log('  - GET    /api/products/:id');
  console.log('  - PUT    /api/products/:id');
  console.log('  - DELETE /api/products/:id');
  console.log('  - GET    /api/categories');
  console.log('  - GET    /api/inventory');
  console.log('  - GET    /api/orders');
  console.log('  - POST   /api/orders');
  console.log('  - GET    /api/orders/:id');
  console.log('  - GET    /api/appointments');
  console.log('  - POST   /api/appointments');
  console.log('====================================');
  console.log('');

  // Initialize WebRTC signaling server
  initSignalingServer(server);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use`);
  } else {
    console.error('❌ Server error:', error);
  }
  process.exit(1);
});

// Keep-alive check
setInterval(() => {
  console.log(`⏰ Server still running at ${new Date().toLocaleTimeString()}`);
}, 30000);
