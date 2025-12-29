/**
 * GDPR/CCPA Consent Manager
 * Handles user consent for cookies, data collection, and privacy preferences
 */

export class ConsentManager {
  constructor() {
    this.storageKey = 'kalakruti-consent';
    this.consent = this.loadConsent();
    this.callbacks = [];
  }

  // Load consent preferences from localStorage
  loadConsent() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading consent:', error);
    }

    return {
      necessary: true, // Always true, cannot be disabled
      analytics: false,
      marketing: false,
      preferences: false,
      timestamp: null,
      version: '1.0',
    };
  }

  // Save consent preferences to localStorage
  saveConsent(preferences) {
    this.consent = {
      ...this.consent,
      ...preferences,
      necessary: true, // Always enforce necessary cookies
      timestamp: new Date().toISOString(),
    };

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.consent));
      this.notifyCallbacks();
    } catch (error) {
      console.error('Error saving consent:', error);
    }
  }

  // Get current consent preferences
  getConsent() {
    return { ...this.consent };
  }

  // Check if user has provided consent
  hasConsent() {
    return this.consent.timestamp !== null;
  }

  // Check if specific category is consented
  hasConsentFor(category) {
    return this.consent[category] === true;
  }

  // Accept all consent categories
  acceptAll() {
    this.saveConsent({
      analytics: true,
      marketing: true,
      preferences: true,
    });
  }

  // Reject all optional consent categories
  rejectAll() {
    this.saveConsent({
      analytics: false,
      marketing: false,
      preferences: false,
    });
  }

  // Withdraw all consent
  withdrawConsent() {
    this.saveConsent({
      analytics: false,
      marketing: false,
      preferences: false,
      timestamp: null,
    });
  }

  // Register callback for consent changes
  onChange(callback) {
    this.callbacks.push(callback);
  }

  // Notify all callbacks of consent changes
  notifyCallbacks() {
    this.callbacks.forEach((callback) => {
      try {
        callback(this.consent);
      } catch (error) {
        console.error('Error in consent callback:', error);
      }
    });
  }

  // Show consent banner
  showBanner() {
    if (this.hasConsent()) {
      return; // Don't show if consent already given
    }

    const banner = this.createBanner();
    document.body.appendChild(banner);
  }

  // Create consent banner HTML
  createBanner() {
    const banner = document.createElement('div');
    banner.id = 'consent-banner';
    banner.className = 'consent-banner';
    banner.innerHTML = `
      <div class="consent-banner-content">
        <div class="consent-banner-text">
          <h3>Your Privacy Matters</h3>
          <p>
            We use cookies and similar technologies to enhance your experience, 
            analyze site usage, and support our marketing efforts. You can manage 
            your preferences at any time.
          </p>
          <a href="/privacy-policy.html" target="_blank" class="consent-link">
            Read our Privacy Policy
          </a>
        </div>
        <div class="consent-banner-actions">
          <button id="consent-settings" class="btn-secondary">
            Manage Preferences
          </button>
          <button id="consent-reject" class="btn-secondary">
            Reject All
          </button>
          <button id="consent-accept" class="btn-primary">
            Accept All
          </button>
        </div>
      </div>
      <div id="consent-preferences" class="consent-preferences" style="display: none;">
        <h4>Cookie Preferences</h4>
        <div class="consent-option">
          <label>
            <input type="checkbox" id="consent-necessary" checked disabled>
            <strong>Necessary</strong>
            <p>Required for the website to function. Cannot be disabled.</p>
          </label>
        </div>
        <div class="consent-option">
          <label>
            <input type="checkbox" id="consent-analytics">
            <strong>Analytics</strong>
            <p>Help us understand how visitors use our website.</p>
          </label>
        </div>
        <div class="consent-option">
          <label>
            <input type="checkbox" id="consent-marketing">
            <strong>Marketing</strong>
            <p>Used to track visitors across websites for marketing purposes.</p>
          </label>
        </div>
        <div class="consent-option">
          <label>
            <input type="checkbox" id="consent-preferences">
            <strong>Preferences</strong>
            <p>Remember your settings and preferences.</p>
          </label>
        </div>
        <div class="consent-preferences-actions">
          <button id="consent-save" class="btn-primary">
            Save Preferences
          </button>
          <button id="consent-cancel" class="btn-secondary">
            Cancel
          </button>
        </div>
      </div>
    `;

    // Add event listeners
    setTimeout(() => {
      this.attachBannerListeners(banner);
    }, 0);

    return banner;
  }

  // Attach event listeners to banner buttons
  attachBannerListeners(banner) {
    const acceptBtn = banner.querySelector('#consent-accept');
    const rejectBtn = banner.querySelector('#consent-reject');
    const settingsBtn = banner.querySelector('#consent-settings');
    const saveBtn = banner.querySelector('#consent-save');
    const cancelBtn = banner.querySelector('#consent-cancel');
    const preferencesPanel = banner.querySelector('#consent-preferences');

    acceptBtn?.addEventListener('click', () => {
      this.acceptAll();
      this.removeBanner();
    });

    rejectBtn?.addEventListener('click', () => {
      this.rejectAll();
      this.removeBanner();
    });

    settingsBtn?.addEventListener('click', () => {
      preferencesPanel.style.display = 'block';
      settingsBtn.style.display = 'none';
      rejectBtn.style.display = 'none';
      acceptBtn.style.display = 'none';
    });

    saveBtn?.addEventListener('click', () => {
      const preferences = {
        analytics: banner.querySelector('#consent-analytics')?.checked || false,
        marketing: banner.querySelector('#consent-marketing')?.checked || false,
        preferences: banner.querySelector('#consent-preferences')?.checked || false,
      };
      this.saveConsent(preferences);
      this.removeBanner();
    });

    cancelBtn?.addEventListener('click', () => {
      this.removeBanner();
    });
  }

  // Remove consent banner from DOM
  removeBanner() {
    const banner = document.getElementById('consent-banner');
    if (banner) {
      banner.remove();
    }
  }
}

// Export singleton instance
export const consentManager = new ConsentManager();
