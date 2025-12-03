/**
 * Shipping Module
 * Handles shipping methods, pickup locations, and delivery tracking
 */

import { Validator } from '../utils/validation.js';
import { Storage } from '../utils/storage.js';

export const Shipping = {
  // Shipping methods with pricing
  shippingMethods: {
    standard: {
      name: 'Standard Delivery',
      description: '11-14 business days',
      baseCost: 99,
      icon: '📦',
      currency: 'INR',
    },
    usDelivery: {
      name: 'US Delivery',
      description: 'Every March and August only',
      baseCost: 27.99,
      icon: '🇺🇸',
      currency: 'USD',
      availableMonths: [3, 8], // March and August
      note: 'Order in advance - Deliveries in March & August',
    },
    pickup: {
      name: 'Store Pickup',
      description: 'FREE - Will notify when ready',
      baseCost: 0,
      icon: '🏪',
      currency: 'INR',
    },
  },

  // Store locations for pickup
  pickupLocations: [
    {
      id: 'store-anand',
      name: 'KalaKruti Anand - Anand',
      address: '123 Fashion Street, Anand',
      city: 'Anand',
      state: 'Gujarat',
      pincode: '388001',
      phone: '+91 98765 43210',
      hours: 'Mon-Fri: 10:00 AM - 10:00 PM, Sat-Sun: 10:00 AM - 8:00 PM',
      available: true,
    },
  ],

  // Current selection
  selectedMethod: 'standard',
  selectedLocation: null,

  // Initialize shipping module
  init() {
    console.log('🚚 Shipping module initializing...');
    this.loadSavedPreferences();
    console.log('✅ Shipping initialized');
  },

  // Load saved shipping preferences
  loadSavedPreferences() {
    const saved = Storage.get('shippingPreferences');
    if (saved) {
      this.selectedMethod = saved.method || 'standard';
      this.selectedLocation = saved.location || null;
    }
  },

  // Save shipping preferences
  savePreferences() {
    Storage.set('shippingPreferences', {
      method: this.selectedMethod,
      location: this.selectedLocation,
    });
  },

  /**
   * Get all available shipping methods
   * @param {string} country - Delivery country (India or US)
   * @returns {Array} Available shipping methods
   */
  getAvailableMethods(country = 'India') {
    const methods = [];

    // Standard delivery for India
    if (country === 'India' || !country) {
      methods.push({
        id: 'standard',
        ...this.shippingMethods.standard,
      });
    }

    // US Delivery - check if current month is March or August
    const currentMonth = new Date().getMonth() + 1;
    const isUSDeliveryMonth =
      this.shippingMethods.usDelivery.availableMonths.includes(currentMonth);

    if (country === 'US' || isUSDeliveryMonth) {
      methods.push({
        id: 'usDelivery',
        ...this.shippingMethods.usDelivery,
      });
    }

    // Pickup always available
    methods.push({
      id: 'pickup',
      ...this.shippingMethods.pickup,
    });

    return methods;
  },

  /**
   * Calculate shipping cost
   * @param {string} method - Shipping method
   * @param {Object} cartData - Cart data with items and total
   * @param {string} pincode - Delivery pincode
   * @param {string} country - Delivery country
   * @returns {number} Shipping cost
   */
  calculateShippingCost(method, cartData = {}, pincode = '', country = 'India') {
    if (method === 'pickup') {
      return 0;
    }

    const methodData = this.shippingMethods[method];
    if (!methodData) {
      return 0;
    }

    let cost = methodData.baseCost;
    const cartTotal = cartData.total || 0;

    // India Standard Delivery
    if (method === 'standard') {
      // Free shipping on orders above ₹3,499
      if (cartTotal >= 3499) {
        return 0;
      }

      // Add distance-based cost
      const distanceCharge = this.calculateDistanceCharge(pincode);
      cost += distanceCharge;

      // Add weight-based cost
      const weightCharge = this.calculateWeightCharge(cartData.items || [], 'INR');
      cost += weightCharge;
    }

    // US Delivery
    if (method === 'usDelivery') {
      // Add weight-based cost for US (different rates)
      const weightCharge = this.calculateWeightCharge(cartData.items || [], 'USD');
      cost += weightCharge;
    }

    return methodData.currency === 'USD' ? parseFloat(cost.toFixed(2)) : Math.round(cost);
  },

  /**
   * Calculate distance-based charges
   * @param {string} pincode - Delivery pincode
   * @returns {number} Distance charge
   */
  calculateDistanceCharge(pincode) {
    if (!pincode) return 0;

    // Simplified distance calculation based on pincode
    // In production, integrate with Google Maps Distance Matrix API
    const firstThree = pincode.substring(0, 3);

    // Gujarat pincodes (380-396)
    if (firstThree >= '380' && firstThree <= '396') {
      return 0; // Local
    }

    // Nearby states (within 500km)
    if (firstThree >= '360' && firstThree < '400') {
      return 100;
    }

    // Rest of India
    return 200;
  },

  /**
   * Calculate weight-based charges
   * @param {Array} items - Cart items
   * @param {string} currency - Currency (INR or USD)
   * @returns {number} Weight charge
   */
  calculateWeightCharge(items, currency = 'INR') {
    if (currency === 'USD') {
      // US: Estimate weight in pounds - assume 3.3 lbs per garment
      const totalWeightLbs = items.length * 3.3;

      // $14 per lb above 5 lbs
      if (totalWeightLbs > 5) {
        return parseFloat(((totalWeightLbs - 5) * 14).toFixed(2));
      }
    } else {
      // India: Estimate weight in kg - assume 1.5kg per garment
      const totalWeightKg = items.length * 1.5;

      // ₹50 per kg above 5kg
      if (totalWeightKg > 5) {
        return Math.round((totalWeightKg - 5) * 50);
      }
    }

    return 0;
  },

  /**
   * Get pickup locations by city
   * @param {string} city - City name
   * @returns {Array} Pickup locations
   */
  getPickupLocations(city = '') {
    if (city) {
      return this.pickupLocations.filter(
        (loc) => loc.city.toLowerCase() === city.toLowerCase() && loc.available
      );
    }
    return this.pickupLocations.filter((loc) => loc.available);
  },

  /**
   * Select shipping method
   * @param {string} method - Method ID
   */
  selectMethod(method) {
    if (this.shippingMethods[method]) {
      this.selectedMethod = method;
      this.savePreferences();
      console.log(`📦 Shipping method selected: ${method}`);
      return true;
    }
    return false;
  },

  /**
   * Select pickup location
   * @param {string} locationId - Location ID
   */
  selectPickupLocation(locationId) {
    const location = this.pickupLocations.find((loc) => loc.id === locationId);
    if (location && location.available) {
      this.selectedLocation = locationId;
      this.savePreferences();
      console.log(`🏪 Pickup location selected: ${location.name}`);
      return true;
    }
    return false;
  },

  /**
   * Get selected method details
   * @returns {Object} Method details
   */
  getSelectedMethod() {
    return {
      id: this.selectedMethod,
      ...this.shippingMethods[this.selectedMethod],
    };
  },

  /**
   * Get selected location details
   * @returns {Object|null} Location details
   */
  getSelectedLocation() {
    if (!this.selectedLocation) return null;
    return this.pickupLocations.find((loc) => loc.id === this.selectedLocation);
  },

  /**
   * Estimate delivery date
   * @param {string} method - Shipping method
   * @returns {Object} Estimated delivery dates
   */
  estimateDelivery(method) {
    const today = new Date();
    let minDays = 0;
    let maxDays = 0;

    switch (method) {
      case 'standard':
        minDays = 11;
        maxDays = 14;
        break;
      case 'usDelivery': {
        // Next March or August
        const currentMonth = today.getMonth() + 1;
        const currentYear = today.getFullYear();
        let deliveryMonth;

        if (currentMonth < 3) {
          deliveryMonth = new Date(currentYear, 2, 1); // March
        } else if (currentMonth < 8) {
          deliveryMonth = new Date(currentYear, 7, 1); // August
        } else {
          deliveryMonth = new Date(currentYear + 1, 2, 1); // Next March
        }

        return {
          min: deliveryMonth,
          max: deliveryMonth,
          text: `Delivery in ${deliveryMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`,
        };
      }
      case 'pickup':
        return {
          min: today,
          max: today,
          text: 'Will notify when ready',
        };
      default:
        minDays = 11;
        maxDays = 14;
    }

    const minDate = new Date(today);
    minDate.setDate(minDate.getDate() + minDays);

    const maxDate = new Date(today);
    maxDate.setDate(maxDate.getDate() + maxDays);

    return {
      min: minDate,
      max: maxDate,
      text: `${this.formatDate(minDate)} - ${this.formatDate(maxDate)}`,
    };
  },

  /**
   * Format date for display
   * @param {Date} date - Date object
   * @returns {string} Formatted date
   */
  formatDate(date) {
    const options = { month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  },

  /**
   * Validate shipping address
   * @param {Object} address - Address data
   * @returns {Object} Validation result
   */
  validateAddress(address) {
    const errors = [];

    if (!address.firstName || address.firstName.trim().length < 2) {
      errors.push('First name is required');
    }

    if (!address.lastName || address.lastName.trim().length < 2) {
      errors.push('Last name is required');
    }

    if (!address.addressLine1 || address.addressLine1.trim().length < 5) {
      errors.push('Address is required');
    }

    if (!address.city || address.city.trim().length < 2) {
      errors.push('City is required');
    }

    if (!address.state || address.state.trim().length < 2) {
      errors.push('State is required');
    }

    if (!Validator.validatePincode(address.pincode)) {
      errors.push('Valid 6-digit pincode is required');
    }

    if (address.phone && !Validator.validatePhone(address.phone)) {
      errors.push('Valid phone number is required');
    }

    return {
      isValid: errors.length === 0,
      errors: errors,
    };
  },

  /**
   * Create tracking number
   * @param {string} orderId - Order ID
   * @returns {string} Tracking number
   */
  createTrackingNumber(orderId) {
    const prefix = 'KKA';
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}${timestamp}${random}`;
  },

  /**
   * Get tracking status stages
   * @returns {Array} Tracking stages
   */
  getTrackingStages() {
    return [
      {
        id: 'confirmed',
        name: 'Order Confirmed',
        icon: '✅',
        description: 'Your order has been confirmed',
      },
      {
        id: 'processing',
        name: 'Processing',
        icon: '📦',
        description: 'Order is being prepared',
      },
      {
        id: 'shipped',
        name: 'Shipped',
        icon: '🚚',
        description: 'Order has been shipped',
      },
      {
        id: 'outForDelivery',
        name: 'Out for Delivery',
        icon: '🛵',
        description: 'Order is out for delivery',
      },
      {
        id: 'delivered',
        name: 'Delivered',
        icon: '🎉',
        description: 'Order has been delivered',
      },
    ];
  },

  /**
   * Get pickup tracking stages
   * @returns {Array} Pickup stages
   */
  getPickupStages() {
    return [
      {
        id: 'confirmed',
        name: 'Order Confirmed',
        icon: '✅',
        description: 'Your order has been confirmed',
      },
      {
        id: 'preparing',
        name: 'Preparing Order',
        icon: '📦',
        description: 'Your order is being prepared',
      },
      {
        id: 'ready',
        name: 'Ready for Pickup',
        icon: '🏪',
        description: 'Order is ready at store',
      },
      {
        id: 'completed',
        name: 'Picked Up',
        icon: '🎉',
        description: 'Order has been picked up',
      },
    ];
  },
};

export default Shipping;
