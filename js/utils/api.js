/**
 * API Utility
 * Handles API requests and data fetching
 */

export const API = {
  baseURL: '/data',

  /**
   * Fetch JSON data
   * @param {string} endpoint - Endpoint path
   * @returns {Promise<Object>} Response data
   */
  async fetchJSON(endpoint) {
    try {
      const response = await fetch(`${this.baseURL}/${endpoint}`);
      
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
   * Post data to API
   * @param {string} endpoint - Endpoint path
   * @param {Object} data - Data to send
   * @returns {Promise<Object>} Response data
   */
  async post(endpoint, data) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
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
   * Load products data
   * @returns {Promise<Object>} Products data
   */
  async getProducts() {
    return this.fetchJSON('products.json');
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
          message: 'Order placed successfully'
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
          message: 'Appointment booked successfully'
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
          message: 'Message sent successfully'
        });
      }, 1000);
    });
  }
};
