/**
 * GDPR/CCPA Privacy Routes
 * Handles Subject Access Requests (SAR) and Right to be Forgotten
 */

const express = require('express');
const router = express.Router();
const { authenticate, optionalAuth } = require('../middleware/auth');
const database = require('../database/database');

/**
 * Subject Access Request (SAR) - Get all user data
 * GET /api/privacy/data-export
 */
router.get('/data-export', authenticate, async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];
    const userEmail = req.headers['x-user-email'];

    // Collect all user data from different sources
    const userData = {
      user: {
        id: userId,
        email: userEmail,
        exportedAt: new Date().toISOString(),
      },
      orders: [],
      preferences: {},
      consent: null,
    };

    // Get user's orders
    const allOrders = database.getAllOrders();
    userData.orders = allOrders.filter((order) => order.email === userEmail);

    // In a real application, you would collect data from multiple sources:
    // - User profile data
    // - Order history
    // - Saved addresses
    // - Payment methods (excluding sensitive data)
    // - Marketing preferences
    // - Cookie consent records
    // - Support tickets
    // - Reviews and ratings

    res.json({
      success: true,
      message: 'Data export generated successfully',
      data: userData,
      dataRetentionPolicy: {
        orders: '7 years (tax compliance)',
        personalData: 'Until account deletion or upon request',
        analytics: '26 months',
        marketingData: 'Until consent withdrawal',
      },
    });
  } catch (error) {
    console.error('Error generating data export:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate data export',
    });
  }
});

/**
 * Right to be Forgotten - Delete user data
 * DELETE /api/privacy/delete-account
 */
router.delete('/delete-account', authenticate, async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];
    const userEmail = req.headers['x-user-email'];
    const { confirmEmail, reason } = req.body;

    // Verify email confirmation
    if (confirmEmail !== userEmail) {
      return res.status(400).json({
        success: false,
        error: 'Email confirmation does not match',
      });
    }

    // Log deletion request for compliance
    console.log(`Data deletion request received:`, {
      userId,
      email: userEmail,
      reason,
      timestamp: new Date().toISOString(),
    });

    // Delete user data (in real app, this would be more comprehensive)
    const allOrders = database.getAllOrders();
    const userOrders = allOrders.filter((order) => order.email === userEmail);

    // Note: For legal/tax compliance, some data may need to be retained
    // Mark for deletion after retention period
    const deletionScheduled = new Date();
    deletionScheduled.setDate(deletionScheduled.getDate() + 30); // 30-day grace period

    // In a real application, you would:
    // 1. Mark account for deletion (30-day grace period)
    // 2. Anonymize or delete personal data
    // 3. Retain necessary data for legal compliance
    // 4. Send confirmation email
    // 5. Revoke all access tokens
    // 6. Remove from mailing lists

    res.json({
      success: true,
      message: 'Account deletion request received',
      details: {
        gracePeriod: '30 days',
        scheduledDeletion: deletionScheduled.toISOString(),
        ordersFound: userOrders.length,
        dataRetained: 'Order data will be anonymized and retained for 7 years for tax compliance',
      },
    });
  } catch (error) {
    console.error('Error processing deletion request:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process deletion request',
    });
  }
});

/**
 * Update consent preferences
 * POST /api/privacy/consent
 */
router.post('/consent', async (req, res) => {
  try {
    const { email, consent } = req.body;

    if (!email || !consent) {
      return res.status(400).json({
        success: false,
        error: 'Email and consent preferences required',
      });
    }

    // Store consent preferences (in real app, save to database)
    const consentRecord = {
      email,
      consent,
      timestamp: new Date().toISOString(),
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    };

    console.log('Consent updated:', consentRecord);

    res.json({
      success: true,
      message: 'Consent preferences updated successfully',
      consent: consentRecord,
    });
  } catch (error) {
    console.error('Error updating consent:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update consent preferences',
    });
  }
});

/**
 * Get current consent preferences
 * GET /api/privacy/consent/:email
 */
router.get('/consent/:email', async (req, res) => {
  try {
    const { email } = req.params;

    // In real app, retrieve from database
    // For now, return empty consent
    res.json({
      success: true,
      consent: {
        email,
        necessary: true,
        analytics: false,
        marketing: false,
        preferences: false,
      },
    });
  } catch (error) {
    console.error('Error retrieving consent:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve consent preferences',
    });
  }
});

/**
 * Withdraw marketing consent
 * POST /api/privacy/unsubscribe
 */
router.post('/unsubscribe', async (req, res) => {
  try {
    const { email, reason } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'Email required',
      });
    }

    // Log unsubscribe request
    console.log('Unsubscribe request:', {
      email,
      reason,
      timestamp: new Date().toISOString(),
    });

    // In real app, update database and remove from email lists

    res.json({
      success: true,
      message: 'You have been unsubscribed from marketing communications',
    });
  } catch (error) {
    console.error('Error processing unsubscribe:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process unsubscribe request',
    });
  }
});

module.exports = router;
