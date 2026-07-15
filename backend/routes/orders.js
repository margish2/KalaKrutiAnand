/**
 * Orders API Routes
 * RESTful endpoints for order management
 */

const express = require('express');
const router = express.Router();
const db = require('../database/database');
const {
  authenticate,
  requireAdmin,
  verifyOrderOwnership,
  verifyGuestOrder,
} = require('../middleware/auth');

// ==================== ORDERS ====================

/**
 * GET /api/orders
 * Get all orders with filtering, sorting, and pagination
 * Query params: customerId, customerEmail, status, paymentStatus, startDate, endDate, search, sortBy, page, limit
 * Admin only - requires authentication
 */
router.get('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const filters = {
      customerId: req.query.customerId,
      customerEmail: req.query.customerEmail,
      status: req.query.status,
      paymentStatus: req.query.paymentStatus,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      search: req.query.search,
      sortBy: req.query.sortBy,
      page: req.query.page,
      limit: req.query.limit,
    };

    const result = await db.getOrders(filters);

    res.json({
      success: true,
      data: result.orders,
      pagination: result.pagination,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/orders/stats
 * Get order statistics
 * Admin only - requires authentication
 */
router.get('/stats', authenticate, requireAdmin, async (req, res) => {
  try {
    const stats = await db.getOrderStats();

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/orders/customer/:customerId
 * Get orders for a specific customer
 * Requires authentication - users can only see their own orders, admins can see all
 */
router.get('/customer/:customerId', authenticate, async (req, res) => {
  try {
    // Non-admin users can only see their own orders
    if (req.user.role !== 'admin' && req.params.customerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'You can only access your own orders',
      });
    }

    const orders = await db.getCustomerOrders(req.params.customerId);

    res.json({
      success: true,
      data: orders,
      count: orders.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/orders/:id
 * Get single order by ID
 * Requires authentication - users can only see their own orders, admins can see all
 */
router.get('/:id', authenticate, verifyOrderOwnership(db), async (req, res) => {
  try {
    const order = await db.getOrder(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    const status = error.message === 'Order not found' ? 404 : 500;
    res.status(status).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/orders/number/:orderNumber
 * Get order by order number
 * Public endpoint for guest tracking - requires email verification via query param
 */
router.get('/number/:orderNumber', verifyGuestOrder(db), (req, res) => {
  try {
    // Order already verified and attached by middleware
    res.json({
      success: true,
      data: req.order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/orders
 * Create a new order
 */
router.post('/', async (req, res) => {
  try {
    const order = await db.createOrder(req.body);

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * PUT /api/orders/:id
 * Update order
 * Requires authentication and admin access
 */
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const order = await db.updateOrder(req.params.id, req.body);

    res.json({
      success: true,
      message: 'Order updated successfully',
      data: order,
    });
  } catch (error) {
    const status = error.message === 'Order not found' ? 404 : 400;
    res.status(status).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * PATCH /api/orders/:id/status
 * Update order status
 * Body: { status, message, updatedBy }
 * Requires admin authentication
 */
router.patch('/:id/status', authenticate, requireAdmin, async (req, res) => {
  try {
    const { status, message, updatedBy } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        error: 'Status is required',
      });
    }

    const order = await db.updateOrderStatus(
      req.params.id,
      status,
      message || '',
      updatedBy || 'system'
    );

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: order,
    });
  } catch (error) {
    const status = error.message === 'Order not found' ? 404 : 400;
    res.status(status).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * PATCH /api/orders/:id/tracking
 * Add tracking information to order
 * Body: { trackingNumber, carrier }
 * Requires admin authentication
 */
router.patch('/:id/tracking', authenticate, requireAdmin, async (req, res) => {
  try {
    const { trackingNumber, carrier } = req.body;

    if (!trackingNumber || !carrier) {
      return res.status(400).json({
        success: false,
        error: 'Tracking number and carrier are required',
      });
    }

    const order = await db.addOrderTracking(req.params.id, trackingNumber, carrier);

    res.json({
      success: true,
      message: 'Tracking information added successfully',
      data: order,
    });
  } catch (error) {
    const status = error.message === 'Order not found' ? 404 : 400;
    res.status(status).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/orders/:id/cancel
 * Cancel order
 * Body: { reason, cancelledBy }
 * Requires authentication - users can only cancel their own orders
 */
router.post('/:id/cancel', authenticate, verifyOrderOwnership(db), async (req, res) => {
  try {
    const { reason, cancelledBy } = req.body;

    const order = await db.cancelOrder(req.params.id, reason || '', cancelledBy || 'customer');

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: order,
    });
  } catch (error) {
    const status = error.message === 'Order not found' ? 404 : 400;
    res.status(status).json({
      success: false,
      error: error.message,
    });
  }
});

// ==================== ZELLE PAYMENT ====================

/**
 * POST /api/orders/:id/payment/screenshot
 * Upload payment screenshot for Zelle payment
 * Body: { screenshotUrl } - URL/path to uploaded screenshot
 * Public endpoint - allows guest checkout
 */
router.post('/:id/payment/screenshot', async (req, res) => {
  try {
    const { screenshotUrl } = req.body;

    if (!screenshotUrl) {
      return res.status(400).json({
        success: false,
        error: 'Screenshot URL is required',
      });
    }

    const order = await db.submitPaymentScreenshot(req.params.id, screenshotUrl);

    res.json({
      success: true,
      message:
        'Payment screenshot submitted successfully. Our team will verify your payment shortly.',
      data: order,
    });
  } catch (error) {
    const status = error.message === 'Order not found' ? 404 : 400;
    res.status(status).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/orders/:id/payment/verify
 * Verify Zelle payment with transaction ID (Admin only)
 * Body: { zelleTransactionId }
 * Requires admin authentication
 */
router.post('/:id/payment/verify', authenticate, requireAdmin, async (req, res) => {
  try {
    const { zelleTransactionId } = req.body;

    if (!zelleTransactionId) {
      return res.status(400).json({
        success: false,
        error: 'Zelle transaction ID is required',
      });
    }

    const adminId = req.user?.id || 'admin';
    const order = await db.verifyZellePayment(req.params.id, zelleTransactionId, adminId);

    res.json({
      success: true,
      message: 'Payment verified successfully. Confirmation email sent to customer.',
      data: order,
    });
  } catch (error) {
    const status = error.message === 'Order not found' ? 404 : 400;
    res.status(status).json({
      success: false,
      error: error.message,
    });
  }
});

module.exports = router;
