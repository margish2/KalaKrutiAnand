/**
 * KalaKruti Anand - Main Application Entry Point
 * Initializes all modules and manages application lifecycle
 */

// Import all modules
import { Navigation } from './modules/navigation.js';
import { Cart } from './modules/cart.js';
import { Products } from './modules/products.js';
import { Customizer } from './modules/customizer.js';
import { Appointments } from './modules/appointments.js';
import { Checkout } from './modules/checkout.js';
import { Account } from './modules/account.js';
import { Testimonials } from './modules/testimonials.js';
import { Navratri } from './modules/navratri.js';
import { Contact } from './modules/contact.js';
import { Orders } from './modules/orders.js';
import Newsletter from './modules/newsletter.js';

// Import utilities
import { Notify } from './utils/notify.js';
import { DOM } from './utils/dom.js';
import { MobileMenu } from './utils/mobile-menu.js';
import { enforceHTTPS } from './utils/security-config.js';
import { consentManager } from './utils/consent-manager.js';
import { analytics } from './utils/analytics.js';

/**
 * Main Application Class
 */
class KalaKrutiApp {
  constructor() {
    this.initialized = false;
    this.modules = {
      navigation: Navigation,
      cart: Cart,
      products: Products,
      customizer: Customizer,
      appointments: Appointments,
      checkout: Checkout,
      account: Account,
      testimonials: Testimonials,
      navratri: Navratri,
      contact: Contact,
      orders: Orders,
      newsletter: Newsletter,
    };
    this.mobileMenu = new MobileMenu();
  }

  /**
   * Initialize the application
   */
  async init() {
    try {
      console.log('🚀 Initializing KalaKruti Anand...');
      console.log('📦 Loaded modules:', Object.keys(this.modules));

      // Enforce HTTPS in production
      enforceHTTPS();

      // Initialize consent manager and show banner if needed
      consentManager.showBanner();

      // Initialize analytics
      analytics.init({
        ga4MeasurementId: 'G-XXXXXXXXXX', // Replace with your GA4 measurement ID
        debug: window.location.hostname === 'localhost',
      });

      // Show loading state
      this.showLoading();

      // Initialize core modules first
      console.log('⚙️ Starting core module initialization...');
      await this.initializeCore();

      // Initialize feature modules
      console.log('⚙️ Starting feature module initialization...');
      await this.initializeModules();

      // Set up global event listeners
      console.log('🎯 Setting up global event listeners...');
      this.setupGlobalListeners();

      // Handle initial route
      console.log('🧭 Handling initial route...');
      this.handleInitialRoute();

      // Hide loading state
      this.hideLoading();

      this.initialized = true;
      console.log('✅ KalaKruti Anand initialized successfully!');
      console.log('📊 Application state:', {
        initialized: this.initialized,
        currentSection: Navigation.currentSection,
      });

      Notify.success('Welcome to KalaKruti Anand!');
    } catch (error) {
      console.error('❌ Error initializing application:', error);
      console.error('📍 Error stack:', error.stack);
      Notify.error('Failed to initialize application. Please refresh the page.');
      // Show error details in development
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        alert(`Initialization Error: ${error.message}\n\nCheck console for details.`);
      }
    }
  }

  /**
   * Initialize core modules (order matters)
   */
  async initializeCore() {
    console.log('Initializing core modules...');

    // 1. Initialize Mobile Menu (for responsive navigation)
    this.mobileMenu.init();

    // 2. Initialize Cart (needs to load from storage first)
    Cart.init();

    // 3. Initialize Navigation
    Navigation.init();

    console.log('✓ Core modules initialized');
  }

  /**
   * Initialize all feature modules
   */
  async initializeModules() {
    console.log('Initializing feature modules...');

    try {
      // Initialize modules in parallel where possible
      await Promise.all([Products.init(), Testimonials.init(), Navratri.init()]);

      // Initialize modules that depend on products
      Customizer.init();

      // Initialize other modules
      Appointments.init();
      Checkout.init();
      Account.init();
      Contact.init();
      Orders.init();
      Newsletter.init();

      console.log('✓ All feature modules initialized');
    } catch (error) {
      console.error('Error initializing modules:', error);
      throw error;
    }
  }

  /**
   * Set up global event listeners
   */
  setupGlobalListeners() {
    // Navigation button clicks
    const sectionButtons = document.querySelectorAll('[data-section]');
    console.log(`🔘 Found ${sectionButtons.length} buttons with [data-section] attribute`);

    if (sectionButtons.length === 0) {
      console.warn('⚠️ No [data-section] buttons found! Check HTML.');
    }

    sectionButtons.forEach((button) => {
      const sectionName = button.getAttribute('data-section');
      console.log(`  ✓ Attaching click listener to button for section: ${sectionName}`);

      button.addEventListener(
        'click',
        (e) => {
          e.preventDefault();
          e.stopPropagation();
          const section = e.currentTarget.getAttribute('data-section');
          console.log(`🖱️ Button clicked for section: ${section}`);
          console.log(`📍 Attempting to navigate to: ${section}`);

          // Verify section exists before navigating
          const targetElement = document.getElementById(section);
          if (!targetElement) {
            console.error(`❌ Section element #${section} not found in DOM!`);
            return;
          }

          console.log(`✓ Section #${section} found, navigating...`);
          Navigation.navigateTo(section);
        },
        true
      ); // Use capture phase
    });

    // Footer Track Order button
    const footerTrackOrderBtn = document.getElementById('footer-track-order');
    if (footerTrackOrderBtn) {
      footerTrackOrderBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const trackOrderModal = document.getElementById('track-order-modal');
        if (trackOrderModal) {
          trackOrderModal.classList.remove('hidden');
        }
      });
    }

    // Handle browser back/forward (handled by Navigation.init)
    // Removed duplicate popstate listener - already in Navigation.init()

    // Handle form submissions globally
    document.addEventListener('submit', (e) => {
      const form = e.target;
      if (form.hasAttribute('data-prevent-default')) {
        e.preventDefault();
      }
    });

    // Global keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      // Escape key to close modals
      if (e.key === 'Escape') {
        this.closeAllModals();
      }
    });

    // Handle window resize for responsive updates
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        this.handleResize();
      }, 250);
    });

    console.log('✓ Global listeners set up');
  }

  /**
   * Handle initial route on page load
   */
  handleInitialRoute() {
    const hash = window.location.hash.slice(1);
    if (hash) {
      Navigation.navigateTo(hash);
    } else {
      Navigation.navigateTo('home');
    }
  }

  /**
   * Show loading overlay
   */
  showLoading() {
    const loading = DOM.$('#loading-overlay');
    if (loading) {
      DOM.show(loading);
    } else {
      // Create loading overlay if it doesn't exist
      const overlay = DOM.create(
        'div',
        {
          id: 'loading-overlay',
          className: 'loading-overlay',
        },
        `
        <div class="loading-spinner">
          <div class="spinner"></div>
          <p>Loading...</p>
        </div>
      `
      );
      document.body.appendChild(overlay);
    }
  }

  /**
   * Hide loading overlay
   */
  hideLoading() {
    const loading = DOM.$('#loading-overlay');
    if (loading) {
      loading.style.display = 'none';
      setTimeout(() => loading.remove(), 100);
    }
    console.log('🎨 Loading overlay hidden');
  }

  /**
   * Close all open modals
   */
  closeAllModals() {
    const modals = document.querySelectorAll('.modal:not(.hidden)');
    modals.forEach((modal) => {
      DOM.hide(modal);
    });
  }

  /**
   * Handle window resize
   */
  handleResize() {
    // Update any responsive elements
    const width = window.innerWidth;

    // Mobile menu adjustments
    if (width < 768) {
      // Mobile view
      document.body.classList.add('mobile-view');
    } else {
      // Desktop view
      document.body.classList.remove('mobile-view');
    }
  }

  /**
   * Clean up and destroy the application
   */
  destroy() {
    console.log('Destroying application...');
    // Clean up event listeners, timers, etc.
    this.initialized = false;
  }
}

// Create and initialize the application
const app = new KalaKrutiApp();

// Global error handler
window.addEventListener('error', (event) => {
  console.error('🚨 Unhandled error:', event.error);
  console.error(
    '📍 Error location:',
    event.filename,
    'Line:',
    event.lineno,
    'Column:',
    event.colno
  );
});

// Unhandled promise rejection handler
window.addEventListener('unhandledrejection', (event) => {
  console.error('🚨 Unhandled promise rejection:', event.reason);
});

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  console.log('⏳ Waiting for DOM to load...');
  document.addEventListener('DOMContentLoaded', () => {
    console.log('✓ DOM loaded, initializing app...');
    app.init();
  });
} else {
  // DOM already loaded
  console.log('✓ DOM already loaded, initializing app...');
  app.init();
}

// Expose app globally for debugging (remove in production)
window.KalaKrutiApp = app;
console.log('🔍 Debug: window.KalaKrutiApp available for inspection');

// Handle page unload
window.addEventListener('beforeunload', () => {
  // Save any pending data
  console.log('Page unloading...');
});

export default app;
