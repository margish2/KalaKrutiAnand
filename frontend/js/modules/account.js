/**
 * Account Module
 * Handles user authentication and account management
 */

import { Auth } from '../utils/auth.js';
import { Storage } from '../utils/storage.js';
import { Notify } from '../utils/notify.js';
import { Validator } from '../utils/validation.js';

export const Account = {
  currentUser: null,
  currentTab: 'login',

  // Initialize account module
  init() {
    try {
      console.log('👤 Account module initializing...');

      // Check for existing session
      this.checkSession();

      // Set up tab navigation
      this.setupTabNavigation();

      // Set up form submissions
      this.setupForms();

      // Set up auth toggle buttons
      this.setupAuthToggle();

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

  // Setup authentication toggle buttons
  setupAuthToggle() {
    const showRegister = document.getElementById('show-register');
    const showLogin = document.getElementById('show-login');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (showRegister) {
      showRegister.addEventListener('click', () => {
        loginForm?.classList.add('hidden');
        registerForm?.classList.remove('hidden');
      });
    }

    if (showLogin) {
      showLogin.addEventListener('click', () => {
        registerForm?.classList.add('hidden');
        loginForm?.classList.remove('hidden');
      });
    }
  },

  // Setup form submissions
  setupForms() {
    // Login form
    const loginForm = document.querySelector('#login-form form');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = loginForm.querySelector('input[type="email"]').value;
        const password = loginForm.querySelector('input[type="password"]').value;

        await this.login({ email, password });
      });
    }

    // Register form
    const registerForm = document.querySelector('#register-form form');
    if (registerForm) {
      registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = {
          firstName: registerForm.querySelector('input[name="firstName"]').value,
          lastName: registerForm.querySelector('input[name="lastName"]').value,
          email: registerForm.querySelector('input[type="email"]').value,
          password: registerForm.querySelectorAll('input[type="password"]')[0].value,
          confirmPassword: registerForm.querySelectorAll('input[type="password"]')[1].value,
        };

        await this.register(formData);
      });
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
   * Switch between account tabs
   * @param {string} tabName - Tab to switch to
   */
  switchTab(tabName) {
    // Check if user is logged in for protected tabs
    if (!this.currentUser && ['profile', 'orders', 'measurements'].includes(tabName)) {
      Notify.error('Please login to access this section');
      return;
    }

    // Hide all tab contents
    const allContents = document.querySelectorAll('.account-tab');
    allContents.forEach((content) => {
      content.classList.remove('active');
    });

    // Remove active class from all nav items
    const allNavItems = document.querySelectorAll('.account-nav-item');
    allNavItems.forEach((item) => {
      item.classList.remove('active');
    });

    // Show target tab
    const targetContent = document.getElementById(`${tabName}-tab`);
    if (targetContent) {
      targetContent.classList.add('active');
    }

    // Set active nav item
    const targetNav = document.querySelector(`[data-tab="${tabName}"]`);
    if (targetNav) {
      targetNav.classList.add('active');
    }

    // Load data for specific tabs
    if (tabName === 'profile' && this.currentUser) {
      this.loadProfile();
    } else if (tabName === 'orders' && this.currentUser) {
      this.loadOrders();
    } else if (tabName === 'measurements' && this.currentUser) {
      this.loadMeasurements();
    }

    this.currentTab = tabName;
  },

  /**
   * Handle login form submission
   * @param {Object} credentials - Email and password
   */
  async login(credentials) {
    try {
      console.log('🔐 Attempting login...');

      // Validate credentials
      const validation = Auth.validateLogin(credentials.email, credentials.password);

      if (!validation.valid) {
        Object.entries(validation.errors).forEach(([field, error]) => {
          Notify.error(error);
        });
        return;
      }

      // Call mock login API
      const response = await this.mockLoginAPI(credentials);

      if (response.success) {
        // Store session
        Storage.set('userSession', {
          token: response.token,
          expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
        });

        Storage.set('userData', response.user);

        this.currentUser = response.user;

        Notify.success(`Welcome back, ${response.user.firstName || response.user.name}!`);

        // Update UI
        this.updateUIForAuthState();

        // Switch to profile tab
        this.switchTab('profile');

        console.log('✅ Login successful');
      } else {
        Notify.error(response.message || 'Login failed');
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      Notify.error('An error occurred during login');
    }
  },

  /**
   * Handle registration form submission
   * @param {Object} userData - User registration data
   */
  async register(userData) {
    try {
      console.log('📝 Attempting registration...');

      // Validate registration data
      const validation = Auth.validateRegistration(userData);

      if (!validation.valid) {
        Object.entries(validation.errors).forEach(([field, error]) => {
          Notify.error(error);
        });
        return;
      }

      // Check password match
      if (userData.password !== userData.confirmPassword) {
        Notify.error('Passwords do not match');
        return;
      }

      // Validate password strength
      const passwordValidation = Auth.validatePassword(userData.password);
      if (!passwordValidation.valid) {
        passwordValidation.errors.forEach((error) => Notify.error(error));
        return;
      }

      // Call mock register API
      const response = await this.mockRegisterAPI(userData);

      if (response.success) {
        Notify.success('Registration successful! Please login.');

        // Auto-login
        await this.login({
          email: userData.email,
          password: userData.password,
        });

        console.log('✅ Registration successful');
      } else {
        Notify.error(response.message || 'Registration failed');
      }
    } catch (error) {
      console.error('❌ Registration error:', error);
      Notify.error('An error occurred during registration');
    }
  },

  // Logout current user
  logout() {
    // Clear session
    Storage.remove('userSession');
    Storage.remove('userData');

    this.currentUser = null;

    Notify.info('You have been logged out');

    // Update UI
    this.updateUIForAuthState();

    // Switch to login tab
    this.switchTab('login');

    // Navigate to home
    setTimeout(() => {
      import('./navigation.js').then(({ Navigation }) => {
        Navigation.navigateTo('home');
      });
    }, 1000);
  },

  // Load user profile data
  loadProfile() {
    if (!this.currentUser) return;

    const form = document.querySelector('#profile-content form');
    if (!form) return;

    // Populate form fields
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

      // Validate profile data
      if (!Validator.isValidEmail(profileData.email)) {
        Notify.error('Please enter a valid email address');
        return;
      }

      if (profileData.phone && !Validator.isValidPhone(profileData.phone)) {
        Notify.error('Please enter a valid phone number');
        return;
      }

      // Call mock update API
      const response = await this.mockUpdateProfileAPI(profileData);

      if (response.success) {
        // Update stored user data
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
    const container = document.getElementById('orders-list');
    if (!container) return;

    // Get orders from localStorage
    const orders = Storage.get('userOrders') || [];

    if (orders.length === 0) {
      container.innerHTML = '<p>No orders found.</p>';
      return;
    }

    container.innerHTML = orders
      .map(
        (order) => `
        <div class="order-item">
          <div class="order-header">
            <h4>Order #${order.id}</h4>
            <span class="order-date">${new Date(order.date).toLocaleDateString()}</span>
          </div>
          <div class="order-details">
            <p><strong>Items:</strong> ${order.items.length}</p>
            <p><strong>Total:</strong> ₹${order.total}</p>
            <p><strong>Status:</strong> <span class="order-status">${order.status}</span></p>
          </div>
        </div>
      `
      )
      .join('');
  },

  // Load saved measurements
  loadMeasurements() {
    const container = document.getElementById('saved-measurements');
    if (!container) return;

    // Get measurements from localStorage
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

  // Update UI based on authentication state
  updateUIForAuthState() {
    const navButtons = document.querySelectorAll('.account-nav-item');

    if (this.currentUser) {
      // Show all tabs when logged in
      navButtons.forEach((button) => {
        button.style.display = 'block';
      });

      // Add logout button
      this.addLogoutButton();
    } else {
      // Hide protected tabs when logged out
      navButtons.forEach((button) => {
        const tab = button.getAttribute('data-tab');
        if (['profile', 'orders', 'measurements'].includes(tab)) {
          button.style.display = 'none';
        } else {
          button.style.display = 'block';
        }
      });

      // Remove logout button
      this.removeLogoutButton();
    }
  },

  // Add logout button
  addLogoutButton() {
    const sidebar = document.querySelector('.account-sidebar .account-nav');
    if (!sidebar) return;

    // Check if logout button already exists
    if (document.getElementById('logout-btn')) return;

    const logoutBtn = document.createElement('button');
    logoutBtn.id = 'logout-btn';
    logoutBtn.className = 'account-nav-item logout-btn';
    logoutBtn.textContent = '🚪 Logout';
    logoutBtn.addEventListener('click', () => this.logout());

    sidebar.appendChild(logoutBtn);
  },

  // Remove logout button
  removeLogoutButton() {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.remove();
    }
  },

  /**
   * Mock login API (replace with real API in production)
   * @param {Object} credentials - Login credentials
   * @returns {Promise<Object>} Response object
   */
  async mockLoginAPI(credentials) {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Check against stored users or use demo account
    const users = Storage.get('registeredUsers') || [];
    const user = users.find((u) => u.email === credentials.email);

    if (user && user.password === credentials.password) {
      return {
        success: true,
        token: 'mock-jwt-token-' + Date.now(),
        user: {
          id: user.id,
          email: user.email,
          name: user.name || `${user.firstName} ${user.lastName}`,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone || '',
        },
      };
    }

    // Demo account for testing
    if (credentials.email === 'demo@kalakrutianand.com' && credentials.password === 'demo123') {
      return {
        success: true,
        token: 'mock-jwt-token-demo',
        user: {
          id: 'demo-001',
          email: 'demo@kalakrutianand.com',
          name: 'Demo User',
          firstName: 'Demo',
          lastName: 'User',
          phone: '+1 (555) 000-0000',
        },
      };
    }

    return {
      success: false,
      message: 'Invalid email or password',
    };
  },

  /**
   * Mock register API (replace with real API in production)
   * @param {Object} userData - Registration data
   * @returns {Promise<Object>} Response object
   */
  async mockRegisterAPI(userData) {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Check if email already exists
    const users = Storage.get('registeredUsers') || [];
    if (users.find((u) => u.email === userData.email)) {
      return {
        success: false,
        message: 'Email already registered',
      };
    }

    // Create new user
    const newUser = {
      id: 'user-' + Date.now(),
      email: userData.email,
      name: `${userData.firstName} ${userData.lastName}`,
      firstName: userData.firstName,
      lastName: userData.lastName,
      phone: userData.phone || '',
      password: userData.password, // In production, this would be hashed on backend
      registeredAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    // Save to storage
    users.push(newUser);
    Storage.set('registeredUsers', users);

    return {
      success: true,
      user: newUser,
    };
  },

  /**
   * Mock update profile API (replace with real API in production)
   * @param {Object} profileData - Updated profile data
   * @returns {Promise<Object>} Response object
   */
  async mockUpdateProfileAPI(profileData) {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    return {
      success: true,
      user: profileData,
    };
  },

  /**
   * Check if user is logged in
   * @returns {boolean} Login status
   */
  isLoggedIn() {
    return this.currentUser !== null;
  },
};
