/**
 * Orders API Tests
 * Integration tests for orders endpoints
 */

const request = require('supertest');
const express = require('express');
const bodyParser = require('body-parser');
const orderRoutes = require('../routes/orders');
const database = require('../database/database');

// Create test app
const app = express();
app.use(bodyParser.json());
app.use('/api/orders', orderRoutes);

describe('Orders API', () => {
  beforeEach(async () => {
    // Clear orders before each test
    await database.clearOrders();
  });

  describe('POST /api/orders', () => {
    it('should create a new order', async () => {
      const orderData = {
        customerName: 'Test Customer',
        customerEmail: 'test@example.com',
        customerPhone: '9876543210',
        items: [
          {
            productId: 'prod-1',
            name: 'Test Product',
            price: 1000,
            quantity: 2,
          },
        ],
        shippingAddress: {
          name: 'Test Customer',
          address: '123 Test Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400001',
          country: 'India',
          phone: '9876543210',
        },
        total: 2000,
        paymentMethod: 'online',
      };

      const response = await request(app).post('/api/orders').send(orderData).expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('orderNumber');
      expect(response.body.data.customerEmail).toBe('test@example.com');
      expect(response.body.data.status).toBe('pending');
    });

    it('should validate required fields', async () => {
      const invalidOrder = {
        customerName: 'Test Customer',
        // Missing email
        items: [],
        total: 0,
      };

      const response = await request(app).post('/api/orders').send(invalidOrder).expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should generate unique order numbers', async () => {
      const orderData = {
        customerName: 'Test Customer',
        customerEmail: 'test@example.com',
        customerPhone: '9876543210',
        items: [
          {
            productId: 'prod-1',
            name: 'Test Product',
            price: 1000,
            quantity: 1,
          },
        ],
        shippingAddress: {
          name: 'Test Customer',
          address: '123 Test Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400001',
          country: 'India',
          phone: '9876543210',
        },
        total: 1000,
        paymentMethod: 'cod',
      };

      const response1 = await request(app).post('/api/orders').send(orderData);

      const response2 = await request(app).post('/api/orders').send(orderData);

      expect(response1.body.data.orderNumber).not.toBe(response2.body.data.orderNumber);
    });
  });

  describe('GET /api/orders/:id', () => {
    it('should retrieve order by ID', async () => {
      // Create an order first
      const orderData = {
        customerName: 'Test Customer',
        customerEmail: 'test@example.com',
        customerPhone: '9876543210',
        items: [
          {
            productId: 'prod-1',
            name: 'Test Product',
            price: 1000,
            quantity: 1,
          },
        ],
        shippingAddress: {
          name: 'Test Customer',
          address: '123 Test Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400001',
          country: 'India',
          phone: '9876543210',
        },
        total: 1000,
        paymentMethod: 'online',
      };

      const createResponse = await request(app).post('/api/orders').send(orderData);

      const orderId = createResponse.body.data.id;

      // Retrieve the order
      const response = await request(app)
        .get(`/api/orders/${orderId}`)
        .set('x-user-id', 'test-user-123')
        .set('x-customer-email', 'test@example.com')
        .set('x-user-email', 'test@example.com')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(orderId);
    });

    it('should return 404 for non-existent order', async () => {
      const response = await request(app)
        .get('/api/orders/non-existent-id')
        .set('x-user-id', 'test-user-123')
        .set('x-customer-email', 'test@example.com')
        .set('x-user-email', 'test@example.com')
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/orders/number/:orderNumber', () => {
    it('should track order with email verification', async () => {
      // Create an order
      const orderData = {
        customerName: 'Test Customer',
        customerEmail: 'test@example.com',
        customerPhone: '9876543210',
        items: [
          {
            productId: 'prod-1',
            name: 'Test Product',
            price: 1000,
            quantity: 1,
          },
        ],
        shippingAddress: {
          name: 'Test Customer',
          address: '123 Test Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400001',
          country: 'India',
          phone: '9876543210',
        },
        total: 1000,
        paymentMethod: 'cod',
      };

      const createResponse = await request(app).post('/api/orders').send(orderData);

      const orderNumber = createResponse.body.data.orderNumber;

      // Track order with correct email
      const response = await request(app)
        .get(`/api/orders/number/${orderNumber}`)
        .query({ email: 'test@example.com' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.orderNumber).toBe(orderNumber);
    });

    it('should reject tracking with wrong email', async () => {
      // Create an order
      const orderData = {
        customerName: 'Test Customer',
        customerEmail: 'test@example.com',
        customerPhone: '9876543210',
        items: [
          {
            productId: 'prod-1',
            name: 'Test Product',
            price: 1000,
            quantity: 1,
          },
        ],
        shippingAddress: {
          name: 'Test Customer',
          address: '123 Test Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400001',
          country: 'India',
          phone: '9876543210',
        },
        total: 1000,
        paymentMethod: 'cod',
      };

      const createResponse = await request(app).post('/api/orders').send(orderData);

      const orderNumber = createResponse.body.data.orderNumber;

      // Try to track with wrong email
      const response = await request(app)
        .get(`/api/orders/number/${orderNumber}`)
        .query({ email: 'wrong@example.com' })
        .expect(404); // Returns 404 for security (doesn't reveal if order exists)

      expect(response.body.success).toBe(false);
    });
  });

  describe('PATCH /api/orders/:id/status', () => {
    it('should update order status (admin only)', async () => {
      // Create an order
      const orderData = {
        customerName: 'Test Customer',
        customerEmail: 'test@example.com',
        customerPhone: '9876543210',
        items: [
          {
            productId: 'prod-1',
            name: 'Test Product',
            price: 1000,
            quantity: 1,
          },
        ],
        shippingAddress: {
          name: 'Test Customer',
          address: '123 Test Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400001',
          country: 'India',
          phone: '9876543210',
        },
        total: 1000,
        paymentMethod: 'online',
      };

      const createResponse = await request(app).post('/api/orders').send(orderData);

      const orderId = createResponse.body.data.id;

      // Update status
      const response = await request(app)
        .patch(`/api/orders/${orderId}/status`)
        .set('x-user-id', 'admin-user-123')
        .set('x-user-role', 'admin')
        .send({ status: 'confirmed' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('confirmed');
    });
  });

  describe('GET /api/orders/stats', () => {
    it('should return order statistics (admin only)', async () => {
      // Create multiple orders
      const orderData = {
        customerName: 'Test Customer',
        customerEmail: 'test@example.com',
        customerPhone: '9876543210',
        items: [
          {
            productId: 'prod-1',
            name: 'Test Product',
            price: 1000,
            quantity: 1,
          },
        ],
        shippingAddress: {
          name: 'Test Customer',
          address: '123 Test Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400001',
          country: 'India',
          phone: '9876543210',
        },
        total: 1000,
        paymentMethod: 'online',
      };

      await request(app).post('/api/orders').send(orderData);
      await request(app).post('/api/orders').send(orderData);

      // Get stats
      const response = await request(app)
        .get('/api/orders/stats')
        .set('x-user-id', 'admin-user-123')
        .set('x-user-role', 'admin')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('totalOrders');
      expect(response.body.data.totalOrders).toBeGreaterThan(0);
    });
  });
});
