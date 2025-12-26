/**
 * Cart Module Tests
 * Tests for shopping cart functionality
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Cart } from '../frontend/js/modules/cart.js';

// Mock dependencies
vi.mock('../frontend/js/utils/storage.js', () => ({
  Storage: {
    get: vi.fn(() => []),
    set: vi.fn(),
    remove: vi.fn(),
  },
}));

vi.mock('../frontend/js/utils/notify.js', () => ({
  Notify: {
    success: vi.fn(),
    info: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('../frontend/js/utils/formatter.js', () => ({
  Formatter: {
    currency: vi.fn((value) => `₹${value.toFixed(2)}`),
  },
}));

describe('Cart Module', () => {
  beforeEach(() => {
    // Reset cart state before each test
    Cart.items = [];
    vi.clearAllMocks();
  });

  describe('addItem', () => {
    it('should add a new item to cart', () => {
      const item = {
        id: 'test-1',
        name: 'Test Product',
        price: 1000,
      };

      Cart.addItem(item, 2);

      expect(Cart.items).toHaveLength(1);
      expect(Cart.items[0]).toMatchObject({
        id: 'test-1',
        name: 'Test Product',
        price: 1000,
        quantity: 2,
      });
    });

    it('should update quantity if item already exists', () => {
      const item = {
        id: 'test-1',
        name: 'Test Product',
        price: 1000,
      };

      Cart.addItem(item, 2);
      Cart.addItem(item, 3);

      expect(Cart.items).toHaveLength(1);
      expect(Cart.items[0].quantity).toBe(5);
    });

    it('should add timestamp when adding item', () => {
      const item = {
        id: 'test-1',
        name: 'Test Product',
        price: 1000,
      };

      Cart.addItem(item);

      expect(Cart.items[0]).toHaveProperty('addedAt');
      expect(new Date(Cart.items[0].addedAt)).toBeInstanceOf(Date);
    });
  });

  describe('removeItem', () => {
    it('should remove item from cart', () => {
      Cart.items = [
        { id: 'test-1', name: 'Product 1', quantity: 1 },
        { id: 'test-2', name: 'Product 2', quantity: 2 },
      ];

      Cart.removeItem('test-1');

      expect(Cart.items).toHaveLength(1);
      expect(Cart.items[0].id).toBe('test-2');
    });

    it('should do nothing if item not found', () => {
      Cart.items = [{ id: 'test-1', name: 'Product 1', quantity: 1 }];

      Cart.removeItem('non-existent');

      expect(Cart.items).toHaveLength(1);
    });
  });

  describe('updateQuantity', () => {
    it('should update item quantity', () => {
      Cart.items = [{ id: 'test-1', name: 'Product 1', quantity: 2 }];

      Cart.updateQuantity('test-1', 5);

      expect(Cart.items[0].quantity).toBe(5);
    });

    it('should remove item if quantity is 0', () => {
      Cart.items = [{ id: 'test-1', name: 'Product 1', quantity: 2 }];

      Cart.updateQuantity('test-1', 0);

      expect(Cart.items).toHaveLength(0);
    });

    it('should remove item if quantity is negative', () => {
      Cart.items = [{ id: 'test-1', name: 'Product 1', quantity: 2 }];

      Cart.updateQuantity('test-1', -1);

      expect(Cart.items).toHaveLength(0);
    });
  });

  describe('clearCart', () => {
    it('should remove all items from cart', () => {
      Cart.items = [
        { id: 'test-1', name: 'Product 1', quantity: 1 },
        { id: 'test-2', name: 'Product 2', quantity: 2 },
      ];

      Cart.clearCart();

      expect(Cart.items).toHaveLength(0);
    });
  });

  describe('getTotal', () => {
    it('should calculate total correctly', () => {
      Cart.items = [
        { id: 'test-1', price: 1000, quantity: 2 },
        { id: 'test-2', price: 500, quantity: 3 },
      ];

      const total = Cart.getTotal();

      expect(total).toBe(3500); // (1000 * 2) + (500 * 3)
    });

    it('should return 0 for empty cart', () => {
      Cart.items = [];

      const total = Cart.getTotal();

      expect(total).toBe(0);
    });
  });

  describe('getItemCount', () => {
    it('should return total item count', () => {
      Cart.items = [
        { id: 'test-1', quantity: 2 },
        { id: 'test-2', quantity: 3 },
      ];

      const count = Cart.getItemCount();

      expect(count).toBe(5);
    });

    it('should return 0 for empty cart', () => {
      Cart.items = [];

      const count = Cart.getItemCount();

      expect(count).toBe(0);
    });
  });
});
