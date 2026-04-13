/**
 * Account Module
 * Handles user authentication (email + OTP) and account management
 */

import { Storage } from '../utils/storage.js';
import { Notify } from '../utils/notify.js';
import { Validator } from '../utils/validation.js';
import { Orders } from './orders.js';

const OTP_API_BASE = '/api/auth/otp';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export const Account = {
  currentUser: null,
  currentTab: 'login',

  // Tracks the email entered in step 1 while we wait for OTP
  _pendingEmail: null,

  // Initialize account module
  init() {
    try {
      console.log('👤 Account module initializing...');

      // Check for existing session
      this.checkSession();

      // Set up tab navigation
      this.setupTabNavigation();

      // Set up OTP login forms
      this.setupOTPForms();

      // Update UI based on login status
      this.updateUIForAuthState();

      console.log('✅ Account module initialized');
    } catch (error) {
      console.error('❌ Error initializing Account module:', error);
      console.error('Stack:', error.stack);
      throw error;
    }
  },

  // Check for existing session
  checkSession() {
    const session = Storage.get('userSession');
    const user = Storage.get('userData');

    if (session && user && session.expiresAt > Date.now()) {
      this.currentUser = user;
      console.log('✅ Session found:', user.email);
    } else {
      // Clear expired session
      Storage.remove('userSession');
      Storage.remove('userData');
      console.log('ℹ️ No valid session found');
    }
  },

  // Setup tab navigation
  setupTabNavigation() {
    const navButtons = document.querySelectorAll('.account-nav-item');

    navButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const tabName = button.getAttribute('data-tab');
        this.switchTab(tabName);
      });
    });
  },

  // ==================== OTP FORMS ====================

  /**
   * Wire up the two-step OTP login UI.
   */
  setupOTPForms() {
    // Step 1 – email form
    const emailForm = document.getElementById('email-step-form');
    if (emailForm) {
      emailForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('otp-email-input').value.trim();
        await this.requestOTP(email);
      });
    }

    // Step 2 – OTP verify form
    const otpForm = document.getElementById('otp-step-form');
    if (otpForm) {
      otpForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const otp = document.getElementById('otp-code-input').value.trim();
        await this.verifyOTP(this._pendingEmail, otp);
      });
    }

    // Resend button
    const resendBtn = document.getElementById('resend-otp-btn');
    if (resendBtn) {
      resendBtn.addEventListener('click', () => this.resendOTP());
    }

    // Change email button
    const changeEmailBtn = document.getElementById('change-email-btn');
    if (changeEmailBtn) {
      changeEmailBtn.addEventListener('click', () => this.showEmailStep());
    }

    // Profile form
    const profileForm = document.querySelector('#profile-content form');
    if (profileForm) {
      profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = {
          firstName: profileForm.querySelector('input[name="firstName"]').value,
          lastName: profileForm.querySelector('input[name="lastName"]').value,
          email: profileForm.querySelector('input[type="email"]').value,
          phone: profileForm.querySelector('input[type="tel"]').value,
        };
        await this.updateProfile(formData);
      });
    }
  },

  /**
   * Show the email entry step (reset to step 1).
   */
  showEmailStep() {
    document.getElementById('otp-email-form')?.classList.remove('hidden');
    document.getElementById('otp-verify-form')?.classList.add('hidden');
    this._pendingEmail = null;
    this._clearErrors();
  },

  /**
   * Show the OTP entry step.
   * @param {string} email
   */
  showOTPStep(email) {
    this._pendingEmail = email;
    document.getElementById('otp-email-form')?.classList.add('hidden');
    const verifyForm = document.getElementById('otp-verify-form');
    if (verifyForm) verifyForm.classList.remove('hidden');

    const sentMsg = document.getElementById('otp-sent-message');
    if (sentMsg) {
      sentMsg.textContent = `A 6-digit code was sent to ${email}.`;
    }

    // Clear the code field
    const codeInput = document.getElementById('otp-code-input');
    if (codeInput) {
      codeInput.value = '';
      codeInput.focus();
    }

    this._clearErrors();
  },

  /**
   * Request an OTP for the given email.
   * @param {string} email
   */
  async requestOTP(email) {
    if (!Validator.isValidEmail(email)) {
      this._showError('otp-email-error', 'Please enter a valid email address.');
      return;
    }

    const btn = document.getElementById('send-otp-btn');
    this._setLoading(btn, true, 'Sending…');
    this._clearErrors();

    try {
      const response = await fetch(`${OTP_API_BASE}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (data.success) {
        Notify.success('Verification code sent! Check your inbox.');
        this.showOTPStep(email);
      } else if (response.status === 429) {
        const cooldown = data.cooldownSeconds || 60;
        this._showError('otp-email-error', data.error || 'Too many requests.');
        this._startCooldownDisplay(cooldown);
      } else {
        this._showError('otp-email-error', data.error || 'Could not send code. Please try again.');
      }
    } catch (err) {
      console.error('❌ OTP send error:', err);
      this._showError('otp-email-error', 'Network error. Please try again.');
    } finally {
      this._setLoading(btn, false, 'Send Code');
    }
  },

  /**
   * Verify the OTP the user entered.
   * @param {string} email
   * @param {string} otp
   */
  async verifyOTP(email, otp) {
    if (!email) {
      this.showEmailStep();
      return;
    }

    const btn = document.getElementById('verify-otp-btn');
    this._setLoading(btn, true, 'Verifying…');
    this._clearErrors();

    try {
      const response = await fetch(`${OTP_API_BASE}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();

      if (data.success) {
        await this._createSession(data);
      } else {
        this._showError('otp-verify-error', data.error || 'Verification failed. Please try again.');
      }
    } catch (err) {
      console.error('❌ OTP verify error:', err);
      this._showError('otp-verify-error', 'Network error. Please try again.');
    } finally {
      this._setLoading(btn, false, 'Verify Code');
    }
  },

  /**
   * Resend OTP to the pending email (with cooldown enforcement).
   */
  async resendOTP() {
    if (!this._pendingEmail) {
      this.showEmailStep();
      return;
    }

    const resendBtn = document.getElementById('resend-otp-btn');
    this._setLoading(resendBtn, true, 'Sending…');
    this._clearErrors();

    try {
      const response = await fetch(`${OTP_API_BASE}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: this._pendingEmail }),
      });

      const data = await response.json();

      if (data.success) {
        Notify.success('New code sent! Check your inbox.');
        const codeInput = document.getElementById('otp-code-input');
        if (codeInput) codeInput.value = '';
      } else if (response.status === 429) {
        const cooldown = data.cooldownSeconds || 60;
        this._startCooldownDisplay(cooldown);
        this._showError('otp-verify-error', data.error || 'Please wait before resending.');
      } else {
        this._showError('otp-verify-error', data.error || 'Could not resend code.');
      }
    } catch (err) {
      console.error('❌ OTP resend error:', err);
      this._showError('otp-verify-error', 'Network error. Please try again.');
    } finally {
      this._setLoading(resendBtn, false, 'Resend Code');
    }
  },

  // ==================== SESSION ====================

  /**
   * Create a logged-in session from a successful verify response.
   * @param {{ token: string, user: { email: string } }} data
   */
  async _createSession(data) {
    Storage.set('userSession', {
      token: data.token,
      expiresAt: Date.now() + SESSION_TTL_MS,
    });

    const user = {
      id: data.user.id || `user-${Date.now()}`,
      email: data.user.email,
      name: data.user.name || data.user.email,
      firstName: data.user.firstName || '',
      lastName: data.user.lastName || '',
      phone: data.user.phone || '',
    };

    Storage.set('userData', user);
    this.currentUser = user;

    Notify.success(`Welcome, ${user.firstName || user.email}!`);

    // Reset OTP UI
    this._pendingEmail = null;
    this.showEmailStep();

    // Update UI and navigate to profile
    this.updateUIForAuthState();
    this.switchTab('profile');

    console.log('✅ OTP login successful');
  },

  // ==================== TAB NAVIGATION ====================

  /**
   * Switch between account tabs
   * @param {string} tabName - Tab to switch to
   */
  switchTab(tabName) {
    if (
      !this.currentUser &&
      ['profile', 'orders', 'measurements', 'newsletter'].includes(tabName)
    ) {
      Notify.error('Please sign in to access this section');
      return;
    }

    const allContents = document.querySelectorAll('.account-tab');
    allContents.forEach((content) => content.classList.remove('active'));

    const allNavItems = document.querySelectorAll('.account-nav-item');
    allNavItems.forEach((item) => item.classList.remove('active'));

    const targetContent = document.getElementById(`${tabName}-tab`);
    if (targetContent) targetContent.classList.add('active');

    const targetNav = document.querySelector(`[data-tab="${tabName}"]`);
    if (targetNav) targetNav.classList.add('active');

    if (tabName === 'profile' && this.currentUser) {
      this.loadProfile();
    } else if (tabName === 'orders' && this.currentUser) {
      this.loadOrders();
    } else if (tabName === 'measurements' && this.currentUser) {
      this.loadMeasurements();
    } else if (tabName === 'newsletter' && this.currentUser) {
      this.loadNewsletterAdmin();
    }

    this.currentTab = tabName;
  },

  /**
   * Load newsletter admin module
   */
  async loadNewsletterAdmin() {
    try {
      const { default: NewsletterAdmin } = await import('./newsletter-admin.js');
      await NewsletterAdmin.init();
    } catch (error) {
      console.error('Error loading newsletter admin:', error);
      Notify.error('Failed to load newsletter admin');
    }
  },

  // Logout current user
  logout() {
    Storage.remove('userSession');
    Storage.remove('userData');
    this.currentUser = null;

    Notify.info('You have been logged out');
    this.updateUIForAuthState();
    this.switchTab('login');

    setTimeout(() => {
      import('./navigation.js').then(({ Navigation }) => {
        Navigation.navigateTo('home');
      });
    }, 1000);
  },

  // ==================== PROFILE ====================

  // Load user profile data
  loadProfile() {
    if (!this.currentUser) return;

    const form = document.querySelector('#profile-content form');
    if (!form) return;

    form.querySelector('input[name="firstName"]').value = this.currentUser.firstName || '';
    form.querySelector('input[name="lastName"]').value = this.currentUser.lastName || '';
    form.querySelector('input[type="email"]').value = this.currentUser.email || '';
    form.querySelector('input[type="tel"]').value = this.currentUser.phone || '';
  },

  /**
   * Update user profile
   * @param {Object} profileData - Updated profile data
   */
  async updateProfile(profileData) {
    try {
      console.log('💾 Updating profile...');

      if (!Validator.isValidEmail(profileData.email)) {
        Notify.error('Please enter a valid email address');
        return;
      }

      if (profileData.phone && !Validator.isValidPhone(profileData.phone)) {
        Notify.error('Please enter a valid phone number');
        return;
      }

      const response = await this.mockUpdateProfileAPI(profileData);

      if (response.success) {
        this.currentUser = { ...this.currentUser, ...profileData };
        Storage.set('userData', this.currentUser);
        Notify.success('Profile updated successfully');
      } else {
        Notify.error(response.message || 'Update failed');
      }
    } catch (error) {
      console.error('❌ Profile update error:', error);
      Notify.error('An error occurred while updating profile');
    }
  },

  // Load user order history
  loadOrders() {
    if (this.currentUser) {
      const customerId = this.currentUser.id || 'guest';
      Orders.loadUserOrders(customerId);
    }
  },

  // Load saved measurements
  loadMeasurements() {
    const container = document.getElementById('saved-measurements');
    if (!container) return;

    const measurements = Storage.get('userMeasurements') || [];

    if (measurements.length === 0) {
      container.innerHTML = '<p>No saved measurements found.</p>';
      return;
    }

    container.innerHTML = measurements
      .map(
        (measurement) => `
        <div class="measurement-item">
          <h4>${measurement.name}</h4>
          <div class="measurement-details">
            <p><strong>Bust:</strong> ${measurement.bust}"</p>
            <p><strong>Waist:</strong> ${measurement.waist}"</p>
            <p><strong>Hip:</strong> ${measurement.hip}"</p>
            <p><strong>Length:</strong> ${measurement.length}"</p>
          </div>
          <p class="measurement-date">Saved on ${new Date(measurement.date).toLocaleDateString()}</p>
        </div>
      `
      )
      .join('');
  },

  // ==================== UI HELPERS ====================

  // Update UI based on authentication state
  updateUIForAuthState() {
    const navButtons = document.querySelectorAll('.account-nav-item');

    if (this.currentUser) {
      navButtons.forEach((button) => {
        button.style.display = 'block';
      });
      this.addLogoutButton();
    } else {
      navButtons.forEach((button) => {
        const tab = button.getAttribute('data-tab');
        if (['profile', 'orders', 'measurements'].includes(tab)) {
          button.style.display = 'none';
        } else {
          button.style.display = 'block';
        }
      });
      this.removeLogoutButton();
    }
  },

  // Add logout button
  addLogoutButton() {
    const sidebar = document.querySelector('.account-sidebar .account-nav');
    if (!sidebar || document.getElementById('logout-btn')) return;

    const logoutBtn = document.createElement('button');
    logoutBtn.id = 'logout-btn';
    logoutBtn.className = 'account-nav-item logout-btn';
    logoutBtn.textContent = '🚪 Logout';
    logoutBtn.addEventListener('click', () => this.logout());
    sidebar.appendChild(logoutBtn);
  },

  // Remove logout button
  removeLogoutButton() {
    document.getElementById('logout-btn')?.remove();
  },

  /**
   * Show an inline error message for a form field.
   * @param {string} elementId
   * @param {string} message
   */
  _showError(elementId, message) {
    const el = document.getElementById(elementId);
    if (el) {
      el.textContent = message;
      el.style.display = 'block';
    }
  },

  _clearErrors() {
    ['otp-email-error', 'otp-verify-error'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = '';
        el.style.display = 'none';
      }
    });
  },

  /**
   * Toggle a button's loading state.
   * @param {HTMLButtonElement|null} btn
   * @param {boolean} loading
   * @param {string} label - Text to display when not loading
   */
  _setLoading(btn, loading, label) {
    if (!btn) return;
    btn.disabled = loading;
    btn.textContent = loading ? '…' : label;
  },

  /**
   * Show a countdown timer on the resend button after a cooldown is enforced.
   * @param {number} seconds
   */
  _startCooldownDisplay(seconds) {
    const resendBtn = document.getElementById('resend-otp-btn');
    const cooldownMsg = document.getElementById('otp-cooldown-msg');

    if (resendBtn) resendBtn.disabled = true;
    if (cooldownMsg) {
      cooldownMsg.style.display = 'inline';
      cooldownMsg.textContent = `Wait ${seconds}s`;
    }

    let remaining = seconds;
    const interval = setInterval(() => {
      remaining -= 1;
      if (cooldownMsg) cooldownMsg.textContent = `Wait ${remaining}s`;
      if (remaining <= 0) {
        clearInterval(interval);
        if (resendBtn) resendBtn.disabled = false;
        if (cooldownMsg) cooldownMsg.style.display = 'none';
      }
    }, 1000);
  },

  // ==================== MOCK APIS (legacy – kept for profile update) ====================

  /**
   * Mock update profile API (replace with real API in production)
   */
  async mockUpdateProfileAPI(profileData) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { success: true, user: profileData };
  },

  /**
   * Check if user is logged in
   * @returns {boolean} Login status
   */
  isLoggedIn() {
    return this.currentUser !== null;
  },
};
