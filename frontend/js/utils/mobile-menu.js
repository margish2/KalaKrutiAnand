/**
 * Mobile Menu Handler
 * Handles hamburger menu toggle for mobile navigation
 */

export class MobileMenu {
  constructor() {
    this.hamburger = null;
    this.navMenu = null;
    this.navLinks = [];
    this.isOpen = false;
  }

  /**
   * Initialize mobile menu
   */
  init() {
    this.hamburger = document.querySelector('.hamburger-menu');
    this.navMenu = document.querySelector('.nav-menu');
    this.navLinks = document.querySelectorAll('.nav-link');

    if (!this.hamburger || !this.navMenu) {
      console.warn('Mobile menu elements not found');
      return;
    }

    this.attachEventListeners();
  }

  /**
   * Attach event listeners
   */
  attachEventListeners() {
    // Toggle menu on hamburger click
    this.hamburger.addEventListener('click', () => this.toggleMenu());

    // Close menu when a link is clicked
    this.navLinks.forEach((link) => {
      link.addEventListener('click', () => this.closeMenu());
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (this.isOpen && !this.navMenu.contains(e.target) && !this.hamburger.contains(e.target)) {
        this.closeMenu();
      }
    });

    // Handle escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.closeMenu();
        this.hamburger.focus();
      }
    });

    // Handle window resize
    window.addEventListener('resize', () => {
      if (window.innerWidth > 767 && this.isOpen) {
        this.closeMenu();
      }
    });
  }

  /**
   * Toggle menu open/closed
   */
  toggleMenu() {
    if (this.isOpen) {
      this.closeMenu();
    } else {
      this.openMenu();
    }
  }

  /**
   * Open menu
   */
  openMenu() {
    this.navMenu.classList.add('active');
    this.hamburger.classList.add('active');
    this.hamburger.setAttribute('aria-expanded', 'true');
    this.isOpen = true;

    // Focus first link for keyboard navigation
    const firstLink = this.navMenu.querySelector('.nav-link');
    if (firstLink) {
      setTimeout(() => firstLink.focus(), 100);
    }
  }

  /**
   * Close menu
   */
  closeMenu() {
    this.navMenu.classList.remove('active');
    this.hamburger.classList.remove('active');
    this.hamburger.setAttribute('aria-expanded', 'false');
    this.isOpen = false;
  }
}

export default MobileMenu;
