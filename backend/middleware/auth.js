/**
 * Authentication Middleware
 * Handles authentication and authorization for protected routes
 */

/**
 * Mock authentication middleware
 * In production, this would verify JWT tokens or session cookies
 */
const authenticate = (req, res, next) => {
  // Mock authentication - check for user header (for testing)
  // In production, verify JWT token or session
  const userId = req.headers['x-user-id'] || req.headers['authorization'];
  const userEmail = req.headers['x-user-email'];

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required',
    });
  }

  // Attach user info to request
  req.user = {
    id: userId,
    email: userEmail || null,
    role: req.headers['x-user-role'] || 'customer', // customer or admin
  };

  next();
};

// Check if user is admin
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'Admin access required',
    });
  }
  next();
};

// Optional authentication - doesn't fail if not authenticated
const optionalAuth = (req, res, next) => {
  const userId = req.headers['x-user-id'] || req.headers['authorization'];
  const userEmail = req.headers['x-user-email'];

  if (userId) {
    req.user = {
      id: userId,
      email: userEmail || null,
      role: req.headers['x-user-role'] || 'customer',
    };
  }

  next();
};

/**
 * Verify order ownership
 * Used to check if the authenticated user owns the order
 */
const verifyOrderOwnership = (database) => {
  return async (req, res, next) => {
    const orderId = req.params.id || req.params.orderId;
    let order;

    try {
      order = await database.getOrder(orderId);
    } catch (error) {
      if (error.message === 'Order not found') {
        return res.status(404).json({
          success: false,
          error: 'Order not found',
        });
      }

      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
      });
    }

    // Admin can access all orders
    if (req.user.role === 'admin') {
      req.order = order;
      return next();
    }

    // Check if user owns the order (by customerId or email)
    const userOwnsOrder =
      (order.customerId || order.userId) === req.user.id ||
      (order.customerEmail || order.email || '').toLowerCase() ===
        (req.user.email || '').toLowerCase();

    if (!userOwnsOrder) {
      return res.status(403).json({
        success: false,
        error: 'You do not have permission to access this order',
      });
    }

    req.order = order;
    next();
  };
};

/**
 * Guest order tracking - verify email without authentication
 * Allows tracking orders by order number + email verification
 */
const verifyGuestOrder = (database) => {
  return async (req, res, next) => {
    const { orderNumber } = req.params;
    const email = req.query.email || req.body.email;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'Email is required for guest order tracking',
      });
    }

    let order;

    try {
      order = await database.getOrderByNumber(orderNumber);
    } catch (error) {
      if (error.message === 'Order not found') {
        return res.status(404).json({
          success: false,
          error: 'Order not found',
        });
      }

      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
      });
    }

    // Verify email matches
    const orderEmail = (order.customerEmail || order.email || '').toLowerCase();
    if (orderEmail !== email.toLowerCase()) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
      });
    }

    req.order = order;
    next();
  };
};

module.exports = {
  authenticate,
  requireAdmin,
  optionalAuth,
  verifyOrderOwnership,
  verifyGuestOrder,
};
