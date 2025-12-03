/**
 * Constants
 * Application-wide constants and enumerations
 */

export const STORAGE_KEYS = {
  CART: 'kalakruti_cart',
  USER: 'kalakruti_user',
  SESSION: 'kalakruti_session',
  PREFERENCES: 'kalakruti_preferences',
  WISHLIST: 'kalakruti_wishlist',
};

export const SECTIONS = {
  HOME: 'home',
  CATALOG: 'catalog',
  CUSTOMIZER: 'customizer',
  APPOINTMENTS: 'appointments',
  CART: 'cart',
  CHECKOUT: 'checkout',
  ACCOUNT: 'account',
  CONTACT: 'contact',
};

export const ACCOUNT_TABS = {
  LOGIN: 'login',
  PROFILE: 'profile',
  ORDERS: 'orders',
  MEASUREMENTS: 'measurements',
};

export const CUSTOMIZER_STEPS = {
  FABRIC: 1,
  COLOR: 2,
  PATTERN: 3,
  STYLE: 4,
  MEASUREMENTS: 5,
};

export const ORDER_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  CONFIRMED: 'confirmed',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

export const APPOINTMENT_TYPES = {
  STORE: 'store',
  VIRTUAL: 'virtual',
};

export const PAYMENT_METHODS = {
  CARD: 'card',
  ZELLE: 'zelle',
  PAYPAL: 'paypal',
  RAZORPAY: 'razorpay',
};

export const REGEX_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^[\d\s\-+()]{10,}$/,
  ZIP_US: /^\d{5}(-\d{4})?$/,
  ZIP_CA: /^[A-Z]\d[A-Z]\s?\d[A-Z]\d$/i,
  ZIP_IN: /^\d{6}$/,
};

export const NAVRATRI_DAYS = 9;

export const DEFAULT_CURRENCY = 'USD';

export const TAX_RATE = 0.08; // 8%

export const FREE_SHIPPING_THRESHOLD = 500;

export const API_ENDPOINTS = {
  PRODUCTS: '/data/products.json',
  TESTIMONIALS: '/data/testimonials.json',
  NAVRATRI_COLORS: '/data/navratri-colors.json',
  APPOINTMENTS: '/data/appointments.json',
  MEASUREMENTS: '/data/measurements.json',
};

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  INVALID_PHONE: 'Please enter a valid phone number.',
  REQUIRED_FIELD: 'This field is required.',
  INVALID_CARD: 'Please enter a valid card number.',
  GENERIC_ERROR: 'Something went wrong. Please try again.',
};

export const SUCCESS_MESSAGES = {
  ADDED_TO_CART: 'Item added to cart successfully!',
  ORDER_PLACED: 'Order placed successfully!',
  APPOINTMENT_BOOKED: 'Appointment booked successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  MESSAGE_SENT: 'Message sent successfully!',
};
