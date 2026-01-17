# Analytics and Reporting

## Overview

KalaKruti Anand includes comprehensive analytics instrumentation for tracking user behavior, sales performance, and campaign metrics. The system integrates with Google Analytics 4 while respecting user consent preferences (GDPR/CCPA compliant).

## Features

### Tracked Events

1. **Product Analytics**
   - Product views
   - Product detail views
   - Top viewed products
   - Product conversion rates

2. **Cart Analytics**
   - Add to cart events
   - Remove from cart events
   - Cart value tracking
   - Abandonment tracking

3. **Checkout Analytics**
   - Checkout begins
   - Checkout completions
   - Conversion funnel
   - Abandonment reasons

4. **Purchase Analytics**
   - Order completions
   - Revenue tracking
   - Average order value
   - Items per order

5. **Search Analytics**
   - Search queries
   - Search result counts
   - Top searches
   - Zero-result searches

6. **Traffic Analytics**
   - Page views
   - Top pages
   - Referrer sources
   - Session tracking

## Frontend Implementation

### Analytics Service

Location: `frontend/js/utils/analytics.js`

```javascript
import { analytics } from './utils/analytics.js';

// Initialize analytics
analytics.init({
  ga4MeasurementId: 'G-XXXXXXXXXX', // Your GA4 measurement ID
  debug: true, // Enable debug mode
});

// Track events
analytics.productView(product);
analytics.addToCart(product, quantity);
analytics.beginCheckout(items, total);
analytics.purchase(order);
analytics.search(query, results);
analytics.event('custom_event', { data: 'value' });
```

### Consent-Aware Tracking

Analytics respects user consent preferences:

```javascript
// Analytics only tracks when consent is given
consentManager.hasConsentFor('analytics'); // Returns true/false

// Tracks only if consent given
analytics.track(event); // Automatically checks consent
```

### Google Analytics 4 Integration

- Automatically loads GA4 script when consent given
- Sends ecommerce events in GA4 format
- Supports enhanced ecommerce tracking
- IP anonymization enabled by default

## Backend API

### Endpoints

#### Track Event

```
POST /api/analytics/track
```

**Request Body:**

```json
{
  "eventType": "product_view",
  "eventData": {
    "productId": "prod_123",
    "price": 2499
  },
  "sessionId": "session_xyz",
  "userId": "user_abc"
}
```

**Response:**

```json
{
  "success": true,
  "eventId": "evt_1234567890_abc123"
}
```

#### Dashboard Metrics (Admin Only)

```
GET /api/analytics/dashboard?startDate=2025-01-01&endDate=2025-12-31
```

**Response:**

```json
{
  "success": true,
  "metrics": {
    "overview": {
      "totalEvents": 15420,
      "totalSessions": 3245,
      "totalUsers": 1823
    },
    "products": {
      "views": 8921,
      "topViewed": [{ "productId": "prod_123", "views": 456 }]
    },
    "cart": {
      "adds": 2341,
      "totalValue": 5834200
    },
    "checkout": {
      "begins": 892,
      "completions": 534
    },
    "conversions": {
      "purchases": 534,
      "revenue": 1332500,
      "averageOrderValue": 2495.5
    },
    "conversionRates": {
      "cartToCheckout": 38.12,
      "checkoutToPurchase": 59.87,
      "viewToCart": 26.24
    }
  }
}
```

#### Product Analytics (Admin Only)

```
GET /api/analytics/products
```

Returns detailed product performance metrics including views, cart adds, and conversion rates.

#### Sales Analytics (Admin Only)

```
GET /api/analytics/sales?period=week
```

Query Parameters:

- `period`: `hour`, `day`, `week`, `month`

Returns sales grouped by time period.

## Tracked Metrics

### Key Performance Indicators (KPIs)

1. **Conversion Rates**
   - View → Cart: % of product views that result in cart adds
   - Cart → Checkout: % of cart adds that begin checkout
   - Checkout → Purchase: % of checkouts that complete

2. **Revenue Metrics**
   - Total Revenue
   - Average Order Value (AOV)
   - Revenue Per Session
   - Revenue Per User

3. **Product Performance**
   - Top Viewed Products
   - Top Purchased Products
   - Product Conversion Rates
   - Product Revenue Contribution

4. **Campaign Metrics**
   - Traffic Sources
   - Referrer Performance
   - Landing Page Performance
   - Campaign ROI

## Integration with Third-Party Platforms

### Google Analytics 4

**Setup:**

1. Create GA4 property in Google Analytics
2. Get Measurement ID (format: `G-XXXXXXXXXX`)
3. Update `frontend/js/app.js`:

```javascript
analytics.init({
  ga4MeasurementId: 'G-YOUR-MEASUREMENT-ID',
});
```

**Events Sent:**

- `page_view`: Page navigation
- `view_item`: Product views
- `add_to_cart`: Cart additions
- `begin_checkout`: Checkout starts
- `purchase`: Order completions
- `search`: Search queries

### Mixpanel / Segment Integration

To add additional analytics platforms:

```javascript
// In analytics.js track() method
track(event) {
  // Existing GA4 tracking...

  // Add Mixpanel
  if (window.mixpanel) {
    mixpanel.track(event.type, event.data);
  }

  // Add Segment
  if (window.analytics) {
    window.analytics.track(event.type, event.data);
  }
}
```

## Privacy Compliance

### GDPR/CCPA Compliance

- ✅ Tracking only enabled with user consent
- ✅ Consent banner shown on first visit
- ✅ Easy opt-out mechanism
- ✅ IP anonymization enabled
- ✅ Data export available (Subject Access Request)
- ✅ Data deletion supported (Right to be Forgotten)

### Data Retention

- **Analytics Events**: 26 months (default)
- **User Sessions**: Session-based (cleared on close)
- **Backend Storage**: 10,000 most recent events (in-memory)

**For production**: Implement proper database storage and retention policies.

## Configuration

### Environment Variables

```env
# Google Analytics
GA4_MEASUREMENT_ID=G-XXXXXXXXXX

# Analytics Settings
ANALYTICS_DEBUG=false
ANALYTICS_MAX_EVENTS=10000
```

### Frontend Configuration

```javascript
analytics.init({
  ga4MeasurementId: process.env.GA4_MEASUREMENT_ID,
  debug: process.env.NODE_ENV === 'development',
  // Custom configuration
  trackPageViews: true,
  trackErrors: true,
  sampleRate: 100, // % of events to track (for high-traffic sites)
});
```

## Testing Analytics

### Development Mode

```javascript
// Enable debug logging
analytics.init({ debug: true });

// View events in console
// [Analytics] GA4 event: add_to_cart { ... }
```

### Google Analytics Debugger

1. Install [Google Analytics Debugger](https://chrome.google.com/webstore/detail/google-analytics-debugger) Chrome extension
2. Open Chrome DevTools
3. Check Console for GA debug messages

### Testing Events

```javascript
// Test product view
analytics.productView({
  id: 'test_123',
  name: 'Test Product',
  price: 1000,
  category: 'Test',
});

// Verify in Network tab
// Look for POST to /api/analytics/track
// or requests to google-analytics.com
```

## Admin Dashboard (Coming Soon)

A visual analytics dashboard will be added with:

- Real-time metrics display
- Interactive charts and graphs
- Date range filtering
- Export functionality
- Campaign comparison tools

## Best Practices

1. **Event Naming**: Use consistent naming conventions
   - Use snake_case: `product_view`, `add_to_cart`
   - Be descriptive: `newsletter_signup` not just `signup`

2. **Data Quality**:
   - Validate data before sending
   - Include relevant context (product ID, price, etc.)
   - Track both success and failure events

3. **Performance**:
   - Events are sent asynchronously
   - Failed requests don't block user interactions
   - Consider sampling for high-traffic sites

4. **Privacy**:
   - Never track PII without consent
   - Anonymize sensitive data
   - Respect Do Not Track signals

## Troubleshooting

### Events Not Appearing in GA4

1. Check Measurement ID is correct
2. Verify user has given analytics consent
3. Check browser console for errors
4. Use GA Debugger extension to verify requests

### Backend Events Not Recording

1. Check `/api/analytics/track` endpoint is accessible
2. Verify CORS settings allow requests
3. Check backend logs for errors
4. Ensure rate limiting isn't blocking requests

### Conversion Rate Issues

1. Verify all funnel steps are tracked
2. Check for missing event data
3. Ensure session IDs are consistent
4. Review date range filters

## Future Enhancements

- [ ] BigQuery integration for large-scale analytics
- [ ] A/B testing framework
- [ ] Heatmap tracking
- [ ] Session replay
- [ ] Predictive analytics
- [ ] Custom report builder
- [ ] Automated insights and alerts
- [ ] Multi-channel attribution

## References

- [Google Analytics 4 Documentation](https://developers.google.com/analytics/devguides/collection/ga4)
- [Enhanced Ecommerce](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce)
- [GDPR Compliance](https://support.google.com/analytics/answer/9019185)
