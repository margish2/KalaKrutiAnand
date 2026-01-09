/**
 * Newsletter Routes
 * Handles newsletter subscription and management
 */

const express = require('express');
const router = express.Router();
const NewsletterSubscriber = require('../models/NewsletterSubscriber');

// In-memory subscribers storage (use database in production)
const subscribers = [];

/**
 * Subscribe to newsletter
 * POST /api/newsletter/subscribe
 */
router.post('/subscribe', async (req, res) => {
  try {
    const { email, consent } = req.body;

    // Validation
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email address is required',
      });
    }

    if (!NewsletterSubscriber.validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address',
      });
    }

    if (!consent) {
      return res.status(400).json({
        success: false,
        message: 'You must accept the privacy policy to subscribe',
      });
    }

    // Check for disposable email
    if (NewsletterSubscriber.isDisposableEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Temporary email addresses are not allowed',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if already subscribed
    const existingSubscriber = subscribers.find((sub) => sub.email === normalizedEmail);

    if (existingSubscriber) {
      if (existingSubscriber.status === 'active') {
        return res.status(409).json({
          success: false,
          message: 'This email is already subscribed to our newsletter',
        });
      } else if (existingSubscriber.status === 'unsubscribed') {
        // Resubscribe
        existingSubscriber.resubscribe();
        return res.status(200).json({
          success: true,
          message: 'Welcome back! You have been resubscribed to our newsletter',
          subscriber: existingSubscriber.toJSON(),
        });
      }
    }

    // Create new subscriber
    const subscriber = new NewsletterSubscriber({
      email: normalizedEmail,
      consent: true,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('user-agent'),
    });

    subscribers.push(subscriber);

    console.log(`✅ New newsletter subscriber: ${subscriber.email}`);

    res.status(201).json({
      success: true,
      message: 'Thank you for subscribing! Check your email for confirmation.',
      subscriber: subscriber.toJSON(),
    });
  } catch (error) {
    console.error('Newsletter subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process subscription. Please try again later.',
    });
  }
});

/**
 * Unsubscribe from newsletter
 * POST /api/newsletter/unsubscribe
 */
router.post('/unsubscribe', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email address is required',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const subscriber = subscribers.find((sub) => sub.email === normalizedEmail);

    if (!subscriber) {
      return res.status(404).json({
        success: false,
        message: 'Email address not found in our subscriber list',
      });
    }

    if (subscriber.status === 'unsubscribed') {
      return res.status(400).json({
        success: false,
        message: 'This email is already unsubscribed',
      });
    }

    subscriber.unsubscribe();

    console.log(`📧 Unsubscribed: ${subscriber.email}`);

    res.status(200).json({
      success: true,
      message: 'You have been successfully unsubscribed from our newsletter',
    });
  } catch (error) {
    console.error('Newsletter unsubscribe error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process unsubscription. Please try again later.',
    });
  }
});

/**
 * Get all subscribers (Admin only)
 * GET /api/newsletter/subscribers
 */
router.get('/subscribers', async (req, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;

    let filteredSubscribers = subscribers;

    // Filter by status
    if (status) {
      filteredSubscribers = subscribers.filter((sub) => sub.status === status);
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedSubscribers = filteredSubscribers.slice(startIndex, endIndex);

    res.status(200).json({
      success: true,
      count: filteredSubscribers.length,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(filteredSubscribers.length / limit),
      subscribers: paginatedSubscribers.map((sub) => sub.toJSON()),
    });
  } catch (error) {
    console.error('Get subscribers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve subscribers',
    });
  }
});

/**
 * Export subscribers list (Admin only)
 * GET /api/newsletter/export
 */
router.get('/export', async (req, res) => {
  try {
    const { status, format = 'json' } = req.query;

    let filteredSubscribers = subscribers;

    // Filter by status
    if (status) {
      filteredSubscribers = subscribers.filter((sub) => sub.status === status);
    }

    if (format === 'csv') {
      // CSV format
      const csvHeader = 'Email,Status,Subscribed At,Unsubscribed At\n';
      const csvRows = filteredSubscribers
        .map(
          (sub) => `${sub.email},${sub.status},${sub.subscribedAt},${sub.unsubscribedAt || 'N/A'}`
        )
        .join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=subscribers.csv');
      res.status(200).send(csvHeader + csvRows);
    } else {
      // JSON format
      res.status(200).json({
        success: true,
        count: filteredSubscribers.length,
        exportedAt: new Date().toISOString(),
        subscribers: filteredSubscribers.map((sub) => sub.toJSON()),
      });
    }
  } catch (error) {
    console.error('Export subscribers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export subscribers',
    });
  }
});

/**
 * Get subscriber statistics (Admin only)
 * GET /api/newsletter/stats
 */
router.get('/stats', async (req, res) => {
  try {
    const activeCount = subscribers.filter((sub) => sub.status === 'active').length;
    const unsubscribedCount = subscribers.filter((sub) => sub.status === 'unsubscribed').length;
    const totalCount = subscribers.length;

    // Calculate growth (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentSubscribers = subscribers.filter(
      (sub) => new Date(sub.subscribedAt) >= thirtyDaysAgo
    );

    res.status(200).json({
      success: true,
      stats: {
        total: totalCount,
        active: activeCount,
        unsubscribed: unsubscribedCount,
        recentGrowth: recentSubscribers.length,
        growthPeriod: '30 days',
      },
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve statistics',
    });
  }
});

module.exports = router;
