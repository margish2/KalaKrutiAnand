/**
 * Vitest Setup File
 * Global test configuration for frontend tests
 */

import { beforeAll, afterEach } from 'vitest';

// Setup global test environment
beforeAll(() => {
  // Mock localStorage
  global.localStorage = {
    data: {},
    getItem(key) {
      return this.data[key] || null;
    },
    setItem(key, value) {
      this.data[key] = value;
    },
    removeItem(key) {
      delete this.data[key];
    },
    clear() {
      this.data = {};
    },
  };

  // Mock sessionStorage
  global.sessionStorage = {
    data: {},
    getItem(key) {
      return this.data[key] || null;
    },
    setItem(key, value) {
      this.data[key] = value;
    },
    removeItem(key) {
      delete this.data[key];
    },
    clear() {
      this.data = {};
    },
  };

  // Mock console methods in tests to reduce noise
  global.console.log = () => {};
  global.console.info = () => {};
  global.console.warn = () => {};
});

// Clean up after each test
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});
