/**
 * KalaKruti Anand Backend API Server
 * Main entry point for the backend application
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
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
console.log('✅ Routes loaded successfully');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// ==================== MIDDLEWARE ====================

// Enable CORS for frontend
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })
);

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
  console.log('====================================');
  console.log('');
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
