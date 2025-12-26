/**
 * Jest Setup File
 * Global test configuration for backend tests
 */

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.PORT = 3999;
process.env.FRONTEND_URL = 'http://localhost:3000';

// Mock console to reduce test output noise
global.console = {
  ...console,
  log: jest.fn(),
  info: jest.fn(),
  debug: jest.fn(),
  // Keep error and warn for debugging
  error: console.error,
  warn: console.warn,
};

// Global test timeout
jest.setTimeout(10000);
