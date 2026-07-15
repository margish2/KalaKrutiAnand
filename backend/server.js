/**
 * KalaKruti Anand Backend API Server
 * Main entry point for the backend application
 */

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const bodyParser = require('body-parser');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Database configuration
const { sequelize, testConnection, syncDatabase } = require('./config/database');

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
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const inventoryRoutes = require('./routes/inventory');
const orderRoutes = require('./routes/orders');
const seedRoutes = require('./routes/seed');
const privacyRoutes = require('./routes/privacy');
const analyticsRoutes = require('./routes/analytics');
const appointmentsRoutes = require('./routes/appointments');
const chatRoutes = require('./routes/chat');
const newsletterRoutes = require('./routes/newsletter');
const currencyRoutes = require('./routes/currency');
const returnsRoutes = require('./routes/returns');
const uploadRoutes = require('./routes/uploads');
const { initSignalingServer } = require('./signaling/signaling-server');
console.log('✅ Routes loaded successfully');

// Allowed origins helper (used by both Express CORS and Socket.IO)
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'http://localhost:8080',
  'http://localhost:3000',
  'http://127.0.0.1:8080',
  'http://127.0.0.1:3000',
];
const corsOriginFn = (origin, callback) => {
  // Allow requests with no origin (mobile apps, server-to-server, curl)
  if (!origin || allowedOrigins.includes(origin)) {
    callback(null, origin || true);
  } else {
    callback(null, false);
  }
};

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Create HTTP server and Socket.IO instance
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: corsOriginFn,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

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
    origin: corsOriginFn,
    credentials: true,
  })
);

// Static serving for uploaded assets
const uploadsDir = uploadRoutes.uploadDir || path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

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
app.use('/api/auth/otp', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/seed', seedRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/currency', currencyRoutes);
app.use('/api/returns', returnsRoutes);
app.use('/api/uploads', uploadRoutes.router);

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

// ==================== WEBSOCKET HANDLERS ====================

// Store active connections
const activeSockets = new Map();

io.on('connection', (socket) => {
  console.log(`💬 Client connected: ${socket.id}`);

  // Join conversation room
  socket.on('join-conversation', (conversationId) => {
    socket.join(`conversation-${conversationId}`);
    activeSockets.set(socket.id, conversationId);
    console.log(`📥 Socket ${socket.id} joined conversation ${conversationId}`);
  });

  // New message event
  socket.on('send-message', (data) => {
    const { conversationId, message } = data;
    // Broadcast to all clients in the conversation room
    io.to(`conversation-${conversationId}`).emit('new-message', message);
    console.log(`💬 Message sent to conversation ${conversationId}`);
  });

  // Typing indicator
  socket.on('typing', (data) => {
    const { conversationId, senderName, senderType } = data;
    socket.to(`conversation-${conversationId}`).emit('user-typing', { senderName, senderType });
  });

  // Stop typing indicator
  socket.on('stop-typing', (data) => {
    const { conversationId } = data;
    socket.to(`conversation-${conversationId}`).emit('user-stop-typing');
  });

  // Message read event
  socket.on('message-read', (data) => {
    const { conversationId, messageId } = data;
    io.to(`conversation-${conversationId}`).emit('message-read', { messageId });
  });

  // Conversation assigned event
  socket.on('conversation-assigned', (data) => {
    const { conversationId, staffId, staffName } = data;
    io.to(`conversation-${conversationId}`).emit('conversation-assigned', { staffId, staffName });
  });

  // Conversation closed event
  socket.on('conversation-closed', (data) => {
    const { conversationId } = data;
    io.to(`conversation-${conversationId}`).emit('conversation-closed');
  });

  // Disconnect
  socket.on('disconnect', () => {
    const conversationId = activeSockets.get(socket.id);
    if (conversationId) {
      console.log(`📤 Socket ${socket.id} left conversation ${conversationId}`);
      activeSockets.delete(socket.id);
    }
    console.log(`💬 Client disconnected: ${socket.id}`);
  });
});

// Make io available to routes
app.set('io', io);

// ==================== START SERVER ====================

// Initialize database and start the server
async function startServer() {
  try {
    // Test database connection
    console.log('🔌 Connecting to PostgreSQL database...');
    await testConnection();
    console.log('✅ Database connection successful');

    // Sync database models (create tables if they don't exist)
    console.log('🔄 Synchronizing database models...');
    await syncDatabase();
    console.log('✅ Database models synchronized');

    // Start the server
    server.listen(PORT, '0.0.0.0', () => {
      console.log('');
      console.log('====================================');
      console.log('  KalaKruti Anand Backend API');
      console.log('====================================');
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 API URL: http://localhost:${PORT}`);
      console.log(`🏥 Health: http://localhost:${PORT}/health`);
      console.log(`💬 WebSocket: ws://localhost:${PORT}`);
      console.log(`🗄️  Database: kalakruti_db (PostgreSQL)`);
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
      console.log('  - GET    /api/chat/*');
      console.log('====================================');
      console.log('');

      // Initialize WebRTC signaling server
      initSignalingServer(server);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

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

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('\n🛑 SIGTERM received, shutting down gracefully...');
  await sequelize.close();
  console.log('✅ Database connection closed');
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('\n🛑 SIGINT received, shutting down gracefully...');
  await sequelize.close();
  console.log('✅ Database connection closed');
  process.exit(0);
});
