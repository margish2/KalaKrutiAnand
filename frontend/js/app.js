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

// Import utilities
import { Notify } from './utils/notify.js';
import { DOM } from './utils/dom.js';
import { MobileMenu } from './utils/mobile-menu.js';
import { enforceHTTPS } from './utils/security-config.js';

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
    };
    this.mobileMenu = new MobileMenu();
  }

  /**
   * Initialize the application
   */
  async init() {
    try {
      console.log('🚀 Initializing KalaKruti Anand...');

      // Enforce HTTPS in production
      enforceHTTPS();

      // Show loading state
      this.showLoading();

      // Initialize core modules first
      await this.initializeCore();

      // Initialize feature modules
      await this.initializeModules();

      // Set up global event listeners
      this.setupGlobalListeners();

      // Handle initial route
      this.handleInitialRoute();

      // Hide loading state
      this.hideLoading();

      this.initialized = true;
      console.log('✅ KalaKruti Anand initialized successfully!');

      Notify.success('Welcome to KalaKruti Anand!');
    } catch (error) {
      console.error('❌ Error initializing application:', error);
      Notify.error('Failed to initialize application. Please refresh the page.');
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
    document.querySelectorAll('[data-section]').forEach((button) => {
      button.addEventListener('click', (e) => {
        const section = e.currentTarget.getAttribute('data-section');
        Navigation.navigateTo(section);
      });
    });

    // Handle browser back/forward
    window.addEventListener('popstate', () => {
      Navigation.handlePopState();
    });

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
      DOM.hide(loading);
      setTimeout(() => loading.remove(), 300);
    }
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

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    app.init();
  });
} else {
  // DOM already loaded
  app.init();
}

// Expose app globally for debugging (remove in production)
window.KalaKrutiApp = app;

// Handle page unload
window.addEventListener('beforeunload', () => {
  // Save any pending data
  console.log('Page unloading...');
});

export default app;
