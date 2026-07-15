/**
 * API Utility
 * Handles API requests and data fetching
 */

export const API = {
  // Backend API URL
  backendURL: 'http://localhost:3001/api',
  // Static data URL (fallback)
  staticDataURL: '/data',
  // Use backend API (set to false for static JSON files)
  useBackend: true,

  /**
   * Fetch JSON data from backend or static files
   * @param {string} endpoint - Endpoint path
   * @returns {Promise<Object>} Response data
   */
  async fetchJSON(endpoint) {
    try {
      const url = this.useBackend
        ? `${this.backendURL}/${endpoint}`
        : `${this.staticDataURL}/${endpoint}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Error fetching ${endpoint}:`, error);
      throw error;
    }
  },

  /**
   * Make GET request to backend
   * @param {string} endpoint - Endpoint path
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} Response data
   */
  async get(endpoint, params = {}) {
    try {
      const url = new URL(`${this.backendURL}/${endpoint}`);
      Object.keys(params).forEach((key) => {
        if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
          url.searchParams.append(key, params[key]);
        }
      });

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Error GET ${endpoint}:`, error);
      throw error;
    }
  },

  /**
   * Make PUT request to backend
   * @param {string} endpoint - Endpoint path
   * @param {Object} data - Data to send
   * @returns {Promise<Object>} Response data
   */
  async put(endpoint, data) {
    try {
      const response = await fetch(`${this.backendURL}/${endpoint}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Error PUT ${endpoint}:`, error);
      throw error;
    }
  },

  /**
   * Make DELETE request to backend
   * @param {string} endpoint - Endpoint path
   * @returns {Promise<Object>} Response data
   */
  async delete(endpoint) {
    try {
      const response = await fetch(`${this.backendURL}/${endpoint}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Error DELETE ${endpoint}:`, error);
      throw error;
    }
  },

  /**
   * Post data to API
   * @param {string} endpoint - Endpoint path
   * @param {Object} data - Data to send
   * @returns {Promise<Object>} Response data
   */
  async post(endpoint, data) {
    try {
      const url = endpoint.startsWith('http')
        ? endpoint
        : `${this.backendURL}/${endpoint.replace(/^\/+/, '')}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Error posting to ${endpoint}:`, error);
      throw error;
    }
  },

  /**
   * Upload file(s) using multipart/form-data
   * @param {string} endpoint - Endpoint path
   * @param {FormData} formData - Form data containing files
   * @returns {Promise<Object>} Response data
   */
  async upload(endpoint, formData) {
    try {
      const url = endpoint.startsWith('http')
        ? endpoint
        : `${this.backendURL}/${endpoint.replace(/^\/+/, '')}`;

      const response = await fetch(url, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Error uploading to ${endpoint}:`, error);
      throw error;
    }
  },

  /**
   * Load products data
   * @param {Object} filters - Filter options
   * @returns {Promise<Object>} Products data
   */
  async getProducts(filters = {}) {
    if (this.useBackend) {
      try {
        const response = await this.get('products', filters);
        // Transform backend response to match frontend expectations
        return {
          products: response.data || [],
          pagination: response.pagination,
        };
      } catch (error) {
        console.warn('Backend unavailable, falling back to static data');
        this.useBackend = false;
        return this.fetchJSON('products.json');
      }
    } else {
      return this.fetchJSON('products.json');
    }
  },

  /**
   * Get single product by ID
   * @param {string} id - Product ID
   * @returns {Promise<Object>} Product data
   */
  async getProduct(id) {
    if (this.useBackend) {
      const response = await this.get(`products/${id}`);
      return response.data;
    } else {
      const data = await this.fetchJSON('products.json');
      return data.products.find((p) => p.id === id);
    }
  },

  /**
   * Search products
   * @param {string} query - Search query
   * @param {Object} filters - Additional filters
   * @returns {Promise<Object>} Search results
   */
  async searchProducts(query, filters = {}) {
    if (this.useBackend) {
      const response = await this.get('products/search', { q: query, ...filters });
      return {
        products: response.data || [],
        pagination: response.pagination,
      };
    } else {
      const data = await this.fetchJSON('products.json');
      const searchResults = data.products.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.description?.toLowerCase().includes(query.toLowerCase())
      );
      return { products: searchResults };
    }
  },

  /**
   * Get categories
   * @returns {Promise<Array>} Categories array
   */
  async getCategories() {
    if (this.useBackend) {
      const response = await this.get('categories');
      return response.data || [];
    } else {
      const data = await this.fetchJSON('products.json');
      return data.categories || [];
    }
  },

  /**
   * Create new product
   * @param {Object} productData - Product data
   * @returns {Promise<Object>} Created product
   */
  async createProduct(productData) {
    if (this.useBackend) {
      const response = await this.post('products', productData);
      return response.data;
    } else {
      throw new Error('Backend required for creating products');
    }
  },

  /**
   * Update product
   * @param {string} id - Product ID
   * @param {Object} updates - Product updates
   * @returns {Promise<Object>} Updated product
   */
  async updateProduct(id, updates) {
    if (this.useBackend) {
      const response = await this.put(`products/${id}`, updates);
      return response.data;
    } else {
      throw new Error('Backend required for updating products');
    }
  },

  /**
   * Delete product
   * @param {string} id - Product ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteProduct(id) {
    if (this.useBackend) {
      return await this.delete(`products/${id}`);
    } else {
      throw new Error('Backend required for deleting products');
    }
  },

  /**
   * Get inventory for product
   * @param {string} productId - Product ID
   * @returns {Promise<Object>} Inventory data
   */
  async getInventory(productId) {
    if (this.useBackend) {
      const response = await this.get(`inventory/${productId}`);
      return response.data;
    } else {
      return { quantity: 100, available: 100, reserved: 0 };
    }
  },

  /**
   * Reserve inventory for cart
   * @param {string} productId - Product ID
   * @param {number} quantity - Quantity to reserve
   * @param {string} reference - Cart/order reference
   * @returns {Promise<Object>} Reservation result
   */
  async reserveInventory(productId, quantity, reference) {
    if (this.useBackend) {
      return await this.post(`inventory/${productId}/reserve`, { quantity, reference });
    } else {
      return { success: true, message: 'Inventory reserved (mock)' };
    }
  },

  /**
   * Release reserved inventory
   * @param {string} productId - Product ID
   * @param {number} quantity - Quantity to release
   * @param {string} reference - Cart/order reference
   * @returns {Promise<Object>} Release result
   */
  async releaseInventory(productId, quantity, reference) {
    if (this.useBackend) {
      return await this.post(`inventory/${productId}/release`, { quantity, reference });
    } else {
      return { success: true, message: 'Inventory released (mock)' };
    }
  },

  /**
   * Load testimonials data
   * @returns {Promise<Object>} Testimonials data
   */
  async getTestimonials() {
    return this.fetchJSON('testimonials.json');
  },

  /**
   * Load Navratri colors data
   * @returns {Promise<Object>} Navratri colors data
   */
  async getNavratriColors() {
    return this.fetchJSON('navratri-colors.json');
  },

  /**
   * Load appointments data
   * @returns {Promise<Object>} Appointments data
   */
  async getAppointments() {
    return this.fetchJSON('appointments.json');
  },

  /**
   * Load measurements data
   * @returns {Promise<Object>} Measurements data
   */
  async getMeasurements() {
    return this.fetchJSON('measurements.json');
  },

  /**
   * Submit order (placeholder - implement with actual backend)
   * @param {Object} orderData - Order information
   * @returns {Promise<Object>} Order confirmation
   */
  async submitOrder(orderData) {
    // TODO: Replace with actual API endpoint
    console.log('Submitting order:', orderData);

    // Simulate API call
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          orderId: `ORD-${Date.now()}`,
          message: 'Order placed successfully',
        });
      }, 1000);
    });
  },

  /**
   * Submit appointment booking (placeholder)
   * @param {Object} appointmentData - Appointment information
   * @returns {Promise<Object>} Booking confirmation
   */
  async bookAppointment(appointmentData) {
    // TODO: Replace with actual API endpoint
    console.log('Booking appointment:', appointmentData);

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          bookingId: `APT-${Date.now()}`,
          message: 'Appointment booked successfully',
        });
      }, 1000);
    });
  },

  /**
   * Submit contact form (placeholder)
   * @param {Object} contactData - Contact form data
   * @returns {Promise<Object>} Submission confirmation
   */
  async submitContact(contactData) {
    // TODO: Replace with actual API endpoint
    console.log('Submitting contact form:', contactData);

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          message: 'Message sent successfully',
        });
      }, 1000);
    });
  },

  // ==================== ORDERS ====================

  /**
   * Create new order
   * @param {Object} orderData - Order data
   * @returns {Promise<Object>} Created order
   */
  async createOrder(orderData) {
    if (this.useBackend) {
      const response = await this.post('orders', orderData);
      return response.data;
    } else {
      throw new Error('Backend required for creating orders');
    }
  },

  /**
   * Get order by ID
   * @param {string} orderId - Order ID
   * @returns {Promise<Object>} Order data
   */
  async getOrder(orderId) {
    if (this.useBackend) {
      const response = await this.get(`orders/${orderId}`);
      return response.data;
    } else {
      throw new Error('Backend required for orders');
    }
  },

  /**
   * Get order by order number
   * @param {string} orderNumber - Order number
   * @param {string} email - Customer email (for guest tracking)
   * @returns {Promise<Object>} Order data
   */
  async getOrderByNumber(orderNumber, email) {
    if (this.useBackend) {
      const response = await this.get(`orders/number/${orderNumber}`, { email });
      return response.data;
    } else {
      throw new Error('Backend required for orders');
    }
  },

  /**
   * Get customer orders
   * @param {string} customerId - Customer ID or email
   * @returns {Promise<Array>} Customer orders
   */
  async getCustomerOrders(customerId) {
    if (this.useBackend) {
      const response = await this.get(`orders/customer/${customerId}`);
      return response.data;
    } else {
      throw new Error('Backend required for orders');
    }
  },

  /**
   * Get all orders with filters
   * @param {Object} filters - Filter options
   * @returns {Promise<Object>} Orders with pagination
   */
  async getOrders(filters = {}) {
    if (this.useBackend) {
      const response = await this.get('orders', filters);
      return {
        orders: response.data,
        pagination: response.pagination,
      };
    } else {
      throw new Error('Backend required for orders');
    }
  },

  /**
   * Update order status
   * @param {string} orderId - Order ID
   * @param {string} status - New status
   * @param {string} message - Optional message
   * @returns {Promise<Object>} Updated order
   */
  async updateOrderStatus(orderId, status, message = '') {
    if (this.useBackend) {
      const response = await this.fetch(`${this.backendURL}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, message }),
      });
      const data = await response.json();
      return data.data;
    } else {
      throw new Error('Backend required for updating orders');
    }
  },

  /**
   * Cancel order
   * @param {string} orderId - Order ID
   * @param {string} reason - Cancellation reason
   * @returns {Promise<Object>} Cancelled order
   */
  async cancelOrder(orderId, reason = '') {
    if (this.useBackend) {
      const response = await this.post(`orders/${orderId}/cancel`, { reason });
      return response.data;
    } else {
      throw new Error('Backend required for cancelling orders');
    }
  },

  /**
   * Add tracking to order
   * @param {string} orderId - Order ID
   * @param {string} trackingNumber - Tracking number
   * @param {string} carrier - Carrier name
   * @returns {Promise<Object>} Updated order
   */
  async addOrderTracking(orderId, trackingNumber, carrier) {
    if (this.useBackend) {
      const response = await this.fetch(`${this.backendURL}/orders/${orderId}/tracking`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackingNumber, carrier }),
      });
      const data = await response.json();
      return data.data;
    } else {
      throw new Error('Backend required for updating orders');
    }
  },

  /**
   * Get analytics dashboard metrics
   * @param {string} startDate - Start date (YYYY-MM-DD)
   * @param {string} endDate - End date (YYYY-MM-DD)
   * @returns {Promise<Object>} Analytics metrics
   */
  async getAnalyticsDashboard(startDate = null, endDate = null) {
    if (this.useBackend) {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const response = await this.get('analytics/dashboard', params);
      return response.data || response;
    } else {
      throw new Error('Backend required for analytics');
    }
  },

  /**
   * Get product analytics
   * @param {number} limit - Number of products to return
   * @returns {Promise<Array>} Product analytics data
   */
  async getProductAnalytics(limit = 10) {
    if (this.useBackend) {
      const response = await this.get('analytics/products', { limit });
      return response.data || response;
    } else {
      throw new Error('Backend required for analytics');
    }
  },

  /**
   * Get sales analytics by period
   * @param {string} period - Period (day, week, month)
   * @returns {Promise<Array>} Sales by period
   */
  async getSalesAnalytics(period = 'day') {
    if (this.useBackend) {
      const response = await this.get('analytics/sales', { period });
      return response.data || response;
    } else {
      throw new Error('Backend required for analytics');
    }
  },

  /**
   * Get all appointments
   * @returns {Promise<Array>} List of appointments
   */

  /**
   * Get appointment by ID
   * @param {string} appointmentId - Appointment ID
   * @returns {Promise<Object>} Appointment details
   */
  async getAppointment(appointmentId) {
    if (this.useBackend) {
      const response = await this.get(`appointments/${appointmentId}`);
      return response.data || response;
    } else {
      throw new Error('Backend required for appointments');
    }
  },

  /**
   * Update appointment status
   * @param {string} appointmentId - Appointment ID
   * @param {Object} updates - Update data
   * @returns {Promise<Object>} Updated appointment
   */
  async updateAppointment(appointmentId, updates) {
    if (this.useBackend) {
      const response = await this.patch(`appointments/${appointmentId}`, updates);
      return response.data || response;
    } else {
      throw new Error('Backend required for appointments');
    }
  },

  /**
   * Cancel appointment
   * @param {string} appointmentId - Appointment ID
   * @returns {Promise<Object>} Cancellation result
   */
  async cancelAppointment(appointmentId) {
    if (this.useBackend) {
      const response = await this.delete(`appointments/${appointmentId}`);
      return response.data || response;
    } else {
      throw new Error('Backend required for appointments');
    }
  },
};
