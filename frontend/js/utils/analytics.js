/**
 * Analytics Service
 * Tracks user interactions and sends data to analytics platforms
 * Respects user consent preferences
 */

import { consentManager } from './consent-manager.js';

class Analytics {
  constructor() {
    this.initialized = false;
    this.queue = [];
    this.sessionId = this.generateSessionId();
    this.userId = null;
    this.providers = {
      ga4: false,
      internal: true,
    };
  }

  // Initialize analytics service
  init(config = {}) {
    if (this.initialized) return;

    this.config = {
      ga4MeasurementId: config.ga4MeasurementId || null,
      debug: config.debug || false,
      ...config,
    };

    // Listen for consent changes
    consentManager.onChange((consent) => {
      this.handleConsentChange(consent);
    });

    // Initialize if analytics consent is already given
    if (consentManager.hasConsentFor('analytics')) {
      this.enableTracking();
    }

    this.initialized = true;
    this.log('Analytics initialized');
  }

  // Handle consent changes
  handleConsentChange(consent) {
    if (consent.analytics) {
      this.enableTracking();
      this.flushQueue();
    } else {
      this.disableTracking();
    }
  }

  // Enable tracking (after consent)
  enableTracking() {
    // Initialize Google Analytics 4 if configured
    if (this.config.ga4MeasurementId && !this.providers.ga4) {
      this.initGA4();
    }

    this.log('Tracking enabled');
  }

  // Disable tracking (consent withdrawn)

  disableTracking() {
    this.providers.ga4 = false;
    this.queue = [];
    this.log('Tracking disabled');
  }

  // Initialize Google Analytics 4
  initGA4() {
    if (!window.gtag) {
      // Load GA4 script
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${this.config.ga4MeasurementId}`;
      document.head.appendChild(script);

      // Initialize gtag
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
      window.gtag('js', new Date());
      window.gtag('config', this.config.ga4MeasurementId, {
        send_page_view: false, // We'll send manually
        anonymize_ip: true,
      });

      this.providers.ga4 = true;
      this.log('GA4 initialized:', this.config.ga4MeasurementId);
    }
  }

  // Track page view
  pageView(path, title) {
    const event = {
      type: 'page_view',
      data: {
        page_path: path || window.location.pathname,
        page_title: title || document.title,
        page_location: window.location.href,
      },
    };

    this.track(event);
  }

  // Track product view
  productView(product) {
    const event = {
      type: 'view_item',
      data: {
        currency: 'INR',
        value: product.price,
        items: [
          {
            item_id: product.id,
            item_name: product.name,
            item_category: product.category,
            price: product.price,
          },
        ],
      },
    };

    this.track(event);
    this.sendToBackend('product_view', { productId: product.id });
  }

  // Track add to cart
  addToCart(product, quantity = 1) {
    const event = {
      type: 'add_to_cart',
      data: {
        currency: 'INR',
        value: product.price * quantity,
        items: [
          {
            item_id: product.id,
            item_name: product.name,
            item_category: product.category,
            price: product.price,
            quantity: quantity,
          },
        ],
      },
    };

    this.track(event);
    this.sendToBackend('cart_add', {
      productId: product.id,
      quantity: quantity,
      value: product.price * quantity,
    });
  }

  // Track remove from cart
  removeFromCart(product, quantity = 1) {
    const event = {
      type: 'remove_from_cart',
      data: {
        currency: 'INR',
        value: product.price * quantity,
        items: [
          {
            item_id: product.id,
            item_name: product.name,
            item_category: product.category,
            price: product.price,
            quantity: quantity,
          },
        ],
      },
    };

    this.track(event);
  }

  // Track begin checkout
  beginCheckout(items, value) {
    const event = {
      type: 'begin_checkout',
      data: {
        currency: 'INR',
        value: value,
        items: items.map((item) => ({
          item_id: item.id,
          item_name: item.name,
          item_category: item.category,
          price: item.price,
          quantity: item.quantity,
        })),
      },
    };

    this.track(event);
    this.sendToBackend('checkout_begin', { value: value, itemCount: items.length });
  }

  // Track purchase/conversion
  purchase(order) {
    const event = {
      type: 'purchase',
      data: {
        transaction_id: order.orderNumber,
        value: order.total,
        currency: 'INR',
        tax: order.tax || 0,
        shipping: order.shippingCost || 0,
        items: order.items.map((item) => ({
          item_id: item.productId,
          item_name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
      },
    };

    this.track(event);
    this.sendToBackend('purchase', {
      orderNumber: order.orderNumber,
      value: order.total,
      itemCount: order.items.length,
    });
  }

  // Track search
  search(query, results) {
    const event = {
      type: 'search',
      data: {
        search_term: query,
        result_count: results,
      },
    };

    this.track(event);
    this.sendToBackend('search', { query: query, results: results });
  }

  // Track custom event
  event(eventName, eventData = {}) {
    const event = {
      type: eventName,
      data: eventData,
    };

    this.track(event);
  }

  // Core tracking method
  track(event) {
    if (!this.initialized) {
      this.queue.push(event);
      return;
    }

    if (!consentManager.hasConsentFor('analytics')) {
      this.log('Tracking blocked - no analytics consent');
      return;
    }

    // Send to Google Analytics 4
    if (this.providers.ga4 && window.gtag) {
      window.gtag('event', event.type, event.data);
      this.log('GA4 event:', event.type, event.data);
    }

    // Log for debugging
    if (this.config.debug) {
      console.log('[Analytics]', event.type, event.data);
    }
  }

  // Send analytics data to backend
  async sendToBackend(eventType, eventData) {
    if (!this.providers.internal) return;

    try {
      const payload = {
        eventType,
        eventData,
        sessionId: this.sessionId,
        userId: this.userId,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        referrer: document.referrer,
        url: window.location.href,
      };

      await fetch('/api/analytics/track', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      this.log('Backend event sent:', eventType);
    } catch (error) {
      console.error('Failed to send analytics to backend:', error);
    }
  }

  // Flush queued events
  flushQueue() {
    while (this.queue.length > 0) {
      const event = this.queue.shift();
      this.track(event);
    }
  }

  // Set user ID for tracking
  setUserId(userId) {
    this.userId = userId;
    if (this.providers.ga4 && window.gtag) {
      window.gtag('set', { user_id: userId });
    }
  }

  // Generate session ID
  generateSessionId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Log debug messages
  log(...args) {
    if (this.config.debug) {
      console.log('[Analytics]', ...args);
    }
  }
}

// Export singleton instance
export const analytics = new Analytics();
