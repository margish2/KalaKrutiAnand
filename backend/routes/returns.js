/**
 * Returns and Refunds API Routes
 * Handles RMA (Return Merchandise Authorization) requests, refund processing, and return management
 */

const express = require('express');
const router = express.Router();
const {
  notifyReturnSubmitted,
  notifyReturnApproved,
  notifyReturnRejected,
  notifyReturnShipped,
  notifyReturnReceived,
  notifyRefundProcessed,
} = require('../utils/notifications/return-notifications');

// In-memory storage (replace with database in production)
let returns = [];
let returnIdCounter = 1;

// Return statuses
const RETURN_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SHIPPED: 'shipped',
  RECEIVED: 'received',
  REFUNDED: 'refunded',
  CANCELLED: 'cancelled',
};

// Return reasons
const RETURN_REASONS = [
  'defective',
  'wrong_item',
  'not_as_described',
  'damaged',
  'size_issue',
  'changed_mind',
  'quality_issue',
  'late_delivery',
  'other',
];

/**
 * GET /api/returns
 * Get all return requests (admin only in production - add auth middleware)
 */
router.get('/', (req, res) => {
  try {
    const { status, userId, orderId } = req.query;

    let filteredReturns = [...returns];

    if (status) {
      filteredReturns = filteredReturns.filter((r) => r.status === status);
    }

    if (userId) {
      filteredReturns = filteredReturns.filter((r) => r.userId === userId);
    }

    if (orderId) {
      filteredReturns = filteredReturns.filter((r) => r.orderId === orderId);
    }

    res.json({
      success: true,
      returns: filteredReturns.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
      total: filteredReturns.length,
    });
  } catch (error) {
    console.error('Error fetching returns:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch return requests',
    });
  }
});

/**
 * GET /api/returns/:id
 * Get a specific return request by ID
 */
router.get('/:id', (req, res) => {
  try {
    const returnRequest = returns.find((r) => r.id === parseInt(req.params.id));

    if (!returnRequest) {
      return res.status(404).json({
        success: false,
        error: 'Return request not found',
      });
    }

    res.json({
      success: true,
      return: returnRequest,
    });
  } catch (error) {
    console.error('Error fetching return:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch return request',
    });
  }
});

/**
 * POST /api/returns
 * Create a new return/refund request (RMA)
 */
router.post('/', (req, res) => {
  try {
    const { orderId, userId, items, reason, comments, refundMethod, bankDetails } = req.body;

    // Validation
    if (!orderId || !userId || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: orderId, userId, items',
      });
    }

    if (!reason || !RETURN_REASONS.includes(reason)) {
      return res.status(400).json({
        success: false,
        error: `Invalid return reason. Must be one of: ${RETURN_REASONS.join(', ')}`,
      });
    }

    // Calculate refund amount
    const refundAmount = items.reduce((total, item) => {
      return total + item.price * item.quantity;
    }, 0);

    const returnRequest = {
      id: returnIdCounter++,
      rmaNumber: `RMA-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      orderId,
      userId,
      items,
      reason,
      comments: comments || '',
      refundMethod: refundMethod || 'original_payment',
      bankDetails: bankDetails || null,
      status: RETURN_STATUS.PENDING,
      refundAmount,
      refundStatus: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      approvedAt: null,
      refundedAt: null,
      trackingNumber: null,
      adminNotes: '',
      timeline: [
        {
          status: RETURN_STATUS.PENDING,
          timestamp: new Date().toISOString(),
          message: 'Return request submitted',
          by: 'customer',
        },
      ],
    };

    returns.push(returnRequest);

    // Send notifications
    const customerInfo = {
      email: 'customer@example.com', // TODO: Get from user profile
      phone: null, // TODO: Get from user profile
      name: 'Customer', // TODO: Get from user profile
    };

    notifyReturnSubmitted(returnRequest, customerInfo).catch((err) =>
      console.error('Failed to send notifications:', err)
    );

    res.status(201).json({
      success: true,
      return: returnRequest,
      message: 'Return request submitted successfully',
    });
  } catch (error) {
    console.error('Error creating return:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create return request',
    });
  }
});

/**
 * PATCH /api/returns/:id/status
 * Update return request status (admin only)
 */
router.patch('/:id/status', (req, res) => {
  try {
    const { status, adminNotes, trackingNumber } = req.body;

    const returnRequest = returns.find((r) => r.id === parseInt(req.params.id));

    if (!returnRequest) {
      return res.status(404).json({
        success: false,
        error: 'Return request not found',
      });
    }

    if (!Object.values(RETURN_STATUS).includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status. Must be one of: ${Object.values(RETURN_STATUS).join(', ')}`,
      });
    }

    // Update return request
    returnRequest.status = status;
    returnRequest.updatedAt = new Date().toISOString();

    if (adminNotes) {
      returnRequest.adminNotes = adminNotes;
    }

    if (trackingNumber) {
      returnRequest.trackingNumber = trackingNumber;
    }

    if (status === RETURN_STATUS.APPROVED) {
      returnRequest.approvedAt = new Date().toISOString();
    }

    // Add timeline entry
    returnRequest.timeline.push({
      status,
      timestamp: new Date().toISOString(),
      message: adminNotes || `Status changed to ${status}`,
      by: 'admin',
    });

    // Send appropriate notification based on status
    const customerInfo = {
      email: 'customer@example.com', // TODO: Get from user profile
      phone: null,
      name: 'Customer',
    };

    if (status === RETURN_STATUS.APPROVED) {
      notifyReturnApproved(returnRequest, customerInfo).catch((err) =>
        console.error('Failed to send approval notification:', err)
      );
    } else if (status === RETURN_STATUS.REJECTED) {
      notifyReturnRejected(returnRequest, customerInfo, adminNotes).catch((err) =>
        console.error('Failed to send rejection notification:', err)
      );
    } else if (status === RETURN_STATUS.SHIPPED) {
      notifyReturnShipped(returnRequest, customerInfo, trackingNumber).catch((err) =>
        console.error('Failed to send shipment notification:', err)
      );
    } else if (status === RETURN_STATUS.RECEIVED) {
      notifyReturnReceived(returnRequest, customerInfo).catch((err) =>
        console.error('Failed to send received notification:', err)
      );
    }

    res.json({
      success: true,
      return: returnRequest,
      message: `Return status updated to ${status}`,
    });
  } catch (error) {
    console.error('Error updating return status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update return status',
    });
  }
});

/**
 * POST /api/returns/:id/refund
 * Process refund for approved return (admin only)
 */
router.post('/:id/refund', async (req, res) => {
  try {
    const { refundAmount, refundMethod, transactionId } = req.body;

    const returnRequest = returns.find((r) => r.id === parseInt(req.params.id));

    if (!returnRequest) {
      return res.status(404).json({
        success: false,
        error: 'Return request not found',
      });
    }

    if (returnRequest.status !== RETURN_STATUS.RECEIVED) {
      return res.status(400).json({
        success: false,
        error: 'Return must be received before processing refund',
      });
    }

    if (returnRequest.refundStatus === 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Refund already processed',
      });
    }

    // TODO: Integrate with payment gateway to process refund
    // Example: Stripe, PayPal, Razorpay refund API call

    // Update return request
    returnRequest.refundStatus = 'completed';
    returnRequest.refundedAt = new Date().toISOString();
    returnRequest.status = RETURN_STATUS.REFUNDED;
    returnRequest.refundTransactionId = transactionId || `TXN-${Date.now()}`;
    returnRequest.updatedAt = new Date().toISOString();

    returnRequest.timeline.push({
      status: RETURN_STATUS.REFUNDED,
      timestamp: new Date().toISOString(),
      message: `Refund of ${refundAmount || returnRequest.refundAmount} processed`,
      by: 'admin',
    });

    // Send refund confirmation notification
    const customerInfo = {
      email: 'customer@example.com', // TODO: Get from user profile
      phone: null,
      name: 'Customer',
    };

    notifyRefundProcessed(returnRequest, customerInfo).catch((err) =>
      console.error('Failed to send refund notification:', err)
    );

    res.json({
      success: true,
      return: returnRequest,
      message: 'Refund processed successfully',
    });
  } catch (error) {
    console.error('Error processing refund:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process refund',
    });
  }
});

/**
 * GET /api/returns/user/:userId
 * Get all returns for a specific user
 */
router.get('/user/:userId', (req, res) => {
  try {
    const userReturns = returns.filter((r) => r.userId === req.params.userId);

    res.json({
      success: true,
      returns: userReturns.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
      total: userReturns.length,
    });
  } catch (error) {
    console.error('Error fetching user returns:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user returns',
    });
  }
});

/**
 * GET /api/returns/order/:orderId
 * Get return request for a specific order
 */
router.get('/order/:orderId', (req, res) => {
  try {
    const orderReturns = returns.filter((r) => r.orderId === req.params.orderId);

    res.json({
      success: true,
      returns: orderReturns,
      total: orderReturns.length,
    });
  } catch (error) {
    console.error('Error fetching order returns:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch order returns',
    });
  }
});

/**
 * DELETE /api/returns/:id
 * Cancel a return request (only if status is PENDING)
 */
router.delete('/:id', (req, res) => {
  try {
    const returnIndex = returns.findIndex((r) => r.id === parseInt(req.params.id));

    if (returnIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Return request not found',
      });
    }

    const returnRequest = returns[returnIndex];

    if (returnRequest.status !== RETURN_STATUS.PENDING) {
      return res.status(400).json({
        success: false,
        error: 'Only pending return requests can be cancelled',
      });
    }

    returnRequest.status = RETURN_STATUS.CANCELLED;
    returnRequest.updatedAt = new Date().toISOString();
    returnRequest.timeline.push({
      status: RETURN_STATUS.CANCELLED,
      timestamp: new Date().toISOString(),
      message: 'Return request cancelled by customer',
      by: 'customer',
    });

    res.json({
      success: true,
      message: 'Return request cancelled successfully',
    });
  } catch (error) {
    console.error('Error cancelling return:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to cancel return request',
    });
  }
});

/**
 * GET /api/returns/stats/summary
 * Get return statistics summary (admin only)
 */
router.get('/stats/summary', (req, res) => {
  try {
    const stats = {
      total: returns.length,
      byStatus: {},
      byReason: {},
      totalRefundAmount: 0,
      averageRefundAmount: 0,
      refundedCount: 0,
    };

    // Calculate statistics
    Object.values(RETURN_STATUS).forEach((status) => {
      stats.byStatus[status] = returns.filter((r) => r.status === status).length;
    });

    RETURN_REASONS.forEach((reason) => {
      stats.byReason[reason] = returns.filter((r) => r.reason === reason).length;
    });

    const refundedReturns = returns.filter((r) => r.refundStatus === 'completed');
    stats.refundedCount = refundedReturns.length;
    stats.totalRefundAmount = refundedReturns.reduce((sum, r) => sum + r.refundAmount, 0);
    stats.averageRefundAmount =
      stats.refundedCount > 0 ? stats.totalRefundAmount / stats.refundedCount : 0;

    res.json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error('Error fetching return stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch return statistics',
    });
  }
});

module.exports = router;
