/**
 * Navigation Module
 * Handles section navigation and active state management
 */

export const Navigation = {
  currentSection: 'home',

  /**
   * Initialize navigation event listeners
   */
  init() {
    console.log('🧭 Navigation module initializing...');

    // Add click listeners to all navigation buttons
    const navButtons = document.querySelectorAll('[data-nav]');
    navButtons.forEach((button) => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        const targetSection = button.getAttribute('data-nav');
        this.navigateTo(targetSection);
      });
    });

    // Handle browser back/forward navigation
    window.addEventListener('popstate', () => {
      const hash = window.location.hash.slice(1) || 'home';
      this.navigateTo(hash, false);
    });

    // Handle initial hash on page load
    const initialHash = window.location.hash.slice(1);
    if (initialHash) {
      this.navigateTo(initialHash, false);
    }

    console.log('✅ Navigation initialized');
  },

  /**
   * Navigate to a specific section
   * @param {string} sectionId - The ID of the section to navigate to
   * @param {boolean} updateHistory - Whether to update browser history
   */
  navigateTo(sectionId, updateHistory = true) {
    // Validate section exists
    const targetSection = document.getElementById(sectionId);
    if (!targetSection) {
      console.warn(`Section '${sectionId}' not found`);
      return;
    }

    // Hide current section
    const currentSection = document.getElementById(this.currentSection);
    if (currentSection) {
      currentSection.classList.remove('active');
    }

    // Show target section
    targetSection.classList.add('active');

    // Update current section
    this.currentSection = sectionId;

    // Update URL hash
    if (updateHistory) {
      window.history.pushState(null, '', `#${sectionId}`);
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Update active nav button
    this.updateActiveNav(sectionId);

    console.log(`📍 Navigated to: ${sectionId}`);
  },

  /**
   * Update active navigation button
   * @param {string} sectionId - The section ID
   */
  updateActiveNav(sectionId) {
    // Remove active class from all nav items
    const navButtons = document.querySelectorAll('[data-nav]');
    navButtons.forEach((button) => {
      button.classList.remove('active');
    });

    // Add active class to current nav item
    const activeButton = document.querySelector(`[data-nav="${sectionId}"]`);
    if (activeButton) {
      activeButton.classList.add('active');
    }
  },
};
