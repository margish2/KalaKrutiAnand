/**
 * Analytics Routes
 * Handles analytics event tracking and metrics retrieval
 */

const express = require('express');
const router = express.Router();
const { requireAdmin, optionalAuth } = require('../middleware/auth');

// In-memory analytics storage (in production, use a database)
const analyticsEvents = [];
const MAX_EVENTS = 10000; // Limit stored events

/**
 * Track analytics event
 * POST /api/analytics/track
 */
router.post('/track', optionalAuth, async (req, res) => {
  try {
    const { eventType, eventData, sessionId, userId, timestamp, userAgent, referrer, url } =
      req.body;

    if (!eventType) {
      return res.status(400).json({
        success: false,
        error: 'Event type is required',
      });
    }

    const event = {
      id: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      eventType,
      eventData: eventData || {},
      sessionId: sessionId || null,
      userId: userId || null,
      timestamp: timestamp || new Date().toISOString(),
      userAgent: userAgent || req.headers['user-agent'],
      referrer: referrer || req.headers.referer,
      url: url || null,
      ip: req.ip,
    };

    // Store event (maintain max limit)
    analyticsEvents.push(event);
    if (analyticsEvents.length > MAX_EVENTS) {
      analyticsEvents.shift(); // Remove oldest
    }

    res.json({
      success: true,
      eventId: event.id,
    });
  } catch (error) {
    console.error('Error tracking analytics event:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to track event',
    });
  }
});

/**
 * Get analytics dashboard metrics (admin only)
 * GET /api/analytics/dashboard
 */
router.get('/dashboard', requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Filter events by date range if provided
    let filteredEvents = analyticsEvents;
    if (startDate || endDate) {
      filteredEvents = analyticsEvents.filter((event) => {
        const eventDate = new Date(event.timestamp);
        if (startDate && eventDate < new Date(startDate)) return false;
        if (endDate && eventDate > new Date(endDate)) return false;
        return true;
      });
    }

    // Calculate metrics
    const metrics = {
      overview: {
        totalEvents: filteredEvents.length,
        totalSessions: new Set(filteredEvents.map((e) => e.sessionId)).size,
        totalUsers: new Set(filteredEvents.map((e) => e.userId).filter(Boolean)).size,
      },
      products: {
        views: filteredEvents.filter((e) => e.eventType === 'product_view').length,
        topViewed: this.getTopProducts(
          filteredEvents.filter((e) => e.eventType === 'product_view')
        ),
      },
      cart: {
        adds: filteredEvents.filter((e) => e.eventType === 'cart_add').length,
        totalValue: filteredEvents
          .filter((e) => e.eventType === 'cart_add')
          .reduce((sum, e) => sum + (e.eventData.value || 0), 0),
      },
      checkout: {
        begins: filteredEvents.filter((e) => e.eventType === 'checkout_begin').length,
        completions: filteredEvents.filter((e) => e.eventType === 'purchase').length,
      },
      conversions: {
        purchases: filteredEvents.filter((e) => e.eventType === 'purchase').length,
        revenue: filteredEvents
          .filter((e) => e.eventType === 'purchase')
          .reduce((sum, e) => sum + (e.eventData.value || 0), 0),
        averageOrderValue:
          filteredEvents.filter((e) => e.eventType === 'purchase').length > 0
            ? filteredEvents
                .filter((e) => e.eventType === 'purchase')
                .reduce((sum, e) => sum + (e.eventData.value || 0), 0) /
              filteredEvents.filter((e) => e.eventType === 'purchase').length
            : 0,
      },
      search: {
        queries: filteredEvents.filter((e) => e.eventType === 'search').length,
        topSearches: this.getTopSearches(filteredEvents.filter((e) => e.eventType === 'search')),
      },
      traffic: {
        totalPageViews: filteredEvents.filter((e) => e.eventType === 'page_view').length,
        topPages: this.getTopPages(filteredEvents.filter((e) => e.eventType === 'page_view')),
        topReferrers: this.getTopReferrers(filteredEvents),
      },
    };

    // Calculate conversion rates
    metrics.conversionRates = {
      cartToCheckout:
        metrics.cart.adds > 0 ? (metrics.checkout.begins / metrics.cart.adds) * 100 : 0,
      checkoutToPurchase:
        metrics.checkout.begins > 0
          ? (metrics.checkout.completions / metrics.checkout.begins) * 100
          : 0,
      viewToCart:
        metrics.products.views > 0 ? (metrics.cart.adds / metrics.products.views) * 100 : 0,
    };

    res.json({
      success: true,
      metrics,
      dateRange: {
        start: startDate || 'all',
        end: endDate || 'now',
      },
    });
  } catch (error) {
    console.error('Error retrieving dashboard metrics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve metrics',
    });
  }
});

/**
 * Get product analytics (admin only)
 * GET /api/analytics/products
 */
router.get('/products', requireAdmin, async (req, res) => {
  try {
    const productViews = analyticsEvents.filter((e) => e.eventType === 'product_view');
    const cartAdds = analyticsEvents.filter((e) => e.eventType === 'cart_add');

    const productStats = this.getProductStats(productViews, cartAdds);

    res.json({
      success: true,
      products: productStats,
    });
  } catch (error) {
    console.error('Error retrieving product analytics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve product analytics',
    });
  }
});

/**
 * Get sales analytics (admin only)
 * GET /api/analytics/sales
 */
router.get('/sales', requireAdmin, async (req, res) => {
  try {
    const { period = 'week' } = req.query;

    const purchases = analyticsEvents.filter((e) => e.eventType === 'purchase');

    const salesByPeriod = this.groupByTimePeriod(purchases, period);

    res.json({
      success: true,
      period,
      sales: salesByPeriod,
      total: {
        orders: purchases.length,
        revenue: purchases.reduce((sum, e) => sum + (e.eventData.value || 0), 0),
      },
    });
  } catch (error) {
    console.error('Error retrieving sales analytics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve sales analytics',
    });
  }
});

// Helper: Get top viewed products

function getTopProducts(viewEvents) {
  const productCounts = {};

  viewEvents.forEach((event) => {
    const productId = event.eventData.productId;
    if (productId) {
      productCounts[productId] = (productCounts[productId] || 0) + 1;
    }
  });

  return Object.entries(productCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([productId, views]) => ({ productId, views }));
}

// Helper: Get top search queries
function getTopSearches(searchEvents) {
  const searchCounts = {};

  searchEvents.forEach((event) => {
    const query = event.eventData.query;
    if (query) {
      searchCounts[query] = (searchCounts[query] || 0) + 1;
    }
  });

  return Object.entries(searchCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([query, count]) => ({ query, count }));
}

// Helper: Get top pages
function getTopPages(pageViewEvents) {
  const pageCounts = {};

  pageViewEvents.forEach((event) => {
    const path = event.eventData.page_path || event.url;
    if (path) {
      pageCounts[path] = (pageCounts[path] || 0) + 1;
    }
  });

  return Object.entries(pageCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([path, views]) => ({ path, views }));
}

// Helper: Get top referrers
function getTopReferrers(events) {
  const referrerCounts = {};

  events.forEach((event) => {
    const referrer = event.referrer;
    if (referrer && !referrer.includes(event.url)) {
      try {
        const domain = new URL(referrer).hostname;
        referrerCounts[domain] = (referrerCounts[domain] || 0) + 1;
      } catch (e) {
        // Invalid URL, skip
      }
    }
  });

  return Object.entries(referrerCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([domain, visits]) => ({ domain, visits }));
}

// Helper: Get product statistics
function getProductStats(viewEvents, cartEvents) {
  const productMap = {};

  viewEvents.forEach((event) => {
    const productId = event.eventData.productId;
    if (productId) {
      if (!productMap[productId]) {
        productMap[productId] = { productId, views: 0, cartAdds: 0 };
      }
      productMap[productId].views++;
    }
  });

  cartEvents.forEach((event) => {
    const productId = event.eventData.productId;
    if (productId) {
      if (!productMap[productId]) {
        productMap[productId] = { productId, views: 0, cartAdds: 0 };
      }
      productMap[productId].cartAdds++;
    }
  });

  return Object.values(productMap)
    .map((product) => ({
      ...product,
      conversionRate: product.views > 0 ? (product.cartAdds / product.views) * 100 : 0,
    }))
    .sort((a, b) => b.views - a.views);
}

// Helper: Group events by time period
function groupByTimePeriod(events, period) {
  const grouped = {};

  events.forEach((event) => {
    const date = new Date(event.timestamp);
    let key;

    switch (period) {
      case 'hour':
        key = date.toISOString().substring(0, 13); // YYYY-MM-DDTHH
        break;
      case 'day':
        key = date.toISOString().substring(0, 10); // YYYY-MM-DD
        break;
      case 'week': {
        // Get week start (Monday)
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay() + 1);
        key = weekStart.toISOString().substring(0, 10);
        break;
      }
      case 'month':
        key = date.toISOString().substring(0, 7); // YYYY-MM
        break;
      default:
        key = date.toISOString().substring(0, 10);
    }

    if (!grouped[key]) {
      grouped[key] = { period: key, orders: 0, revenue: 0 };
    }

    grouped[key].orders++;
    grouped[key].revenue += event.eventData.value || 0;
  });

  return Object.values(grouped).sort((a, b) => a.period.localeCompare(b.period));
}

// Attach helper methods to router for access in route handlers
router.getTopProducts = getTopProducts;
router.getTopSearches = getTopSearches;
router.getTopPages = getTopPages;
router.getTopReferrers = getTopReferrers;
router.getProductStats = getProductStats;
router.groupByTimePeriod = groupByTimePeriod;

module.exports = router;
