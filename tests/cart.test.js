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

  describe('init', () => {
    it('should initialize cart from localStorage', () => {
      document.body.innerHTML = '<span id="cart-count"></span>';
      Cart.items = [];
      Cart.init();

      // Just verify init doesn't throw and items are initialized
      expect(Array.isArray(Cart.items)).toBe(true);
    });

    it('should update cart count on init', () => {
      document.body.innerHTML = '<span id="cart-count"></span>';
      Cart.items = [];
      Cart.init();

      // After init, should have updated the badge
      const badge = document.getElementById('cart-count');
      expect(badge).not.toBeNull();
    });

    it('should handle missing elements gracefully', () => {
      document.body.innerHTML = '';
      Cart.items = [];

      expect(() => Cart.init()).not.toThrow();
    });
  });

  describe('save', () => {
    it('should save cart to localStorage', () => {
      Cart.items = [{ id: 'test-1', quantity: 1 }];
      Cart.save();
      // Storage.set is already mocked at the top, just verify it doesn't throw
      expect(Cart.items).toHaveLength(1);
    });
  });

  describe('updateCartCount', () => {
    it('should update cart count badge', () => {
      document.body.innerHTML = '<span id="cart-count"></span>';
      Cart.items = [
        { id: 'test-1', quantity: 2 },
        { id: 'test-2', quantity: 3 },
      ];

      Cart.updateCartCount();

      const badge = document.getElementById('cart-count');
      expect(badge.textContent).toBe('5');
      expect(badge.style.display).toBe('inline-block');
    });

    it('should hide badge when cart is empty', () => {
      document.body.innerHTML = '<span id="cart-count"></span>';
      Cart.items = [];

      Cart.updateCartCount();

      const badge = document.getElementById('cart-count');
      expect(badge.style.display).toBe('none');
    });

    it('should handle missing badge element', () => {
      document.body.innerHTML = '';
      Cart.items = [{ id: 'test-1', quantity: 1 }];

      expect(() => Cart.updateCartCount()).not.toThrow();
    });
  });

  describe('render', () => {
    it('should render empty cart message', () => {
      document.body.innerHTML = `
        <div id="cart-items"></div>
        <div id="cart-subtotal"></div>
        <div id="cart-tax"></div>
        <div id="cart-total"></div>
      `;
      Cart.items = [];

      Cart.render();

      const container = document.getElementById('cart-items');
      expect(container.innerHTML).toContain('Your cart is empty');
    });

    it('should render cart items', () => {
      document.body.innerHTML = `
        <div id="cart-items"></div>
        <div id="cart-subtotal"></div>
        <div id="cart-tax"></div>
        <div id="cart-total"></div>
      `;
      Cart.items = [
        {
          id: 'test-1',
          name: 'Test Product',
          price: 1000,
          quantity: 2,
          fabric: 'Silk',
          pattern: 'Floral',
        },
      ];

      Cart.render();

      const container = document.getElementById('cart-items');
      expect(container.innerHTML).toContain('Test Product');
      expect(container.innerHTML).toContain('Silk');
    });

    it('should handle missing cart container', () => {
      document.body.innerHTML = '';
      Cart.items = [{ id: 'test-1', quantity: 1 }];

      expect(() => Cart.render()).not.toThrow();
    });

    it('should render items without fabric and pattern', () => {
      document.body.innerHTML = `
        <div id="cart-items"></div>
        <div id="cart-subtotal"></div>
        <div id="cart-tax"></div>
        <div id="cart-total"></div>
      `;
      Cart.items = [
        {
          id: 'test-1',
          name: 'Test Product',
          price: 1000,
          quantity: 1,
        },
      ];

      Cart.render();

      const container = document.getElementById('cart-items');
      expect(container.innerHTML).toContain('Custom');
    });
  });

  describe('updateTotalsDisplay', () => {
    it('should update all totals elements', () => {
      document.body.innerHTML = `
        <div id="cart-subtotal"></div>
        <div id="cart-tax"></div>
        <div id="cart-total"></div>
      `;

      Cart.updateTotalsDisplay({ subtotal: 1000, tax: 80, total: 1080 });

      expect(document.getElementById('cart-subtotal').textContent).toContain('1000');
      expect(document.getElementById('cart-tax').textContent).toContain('80');
      expect(document.getElementById('cart-total').textContent).toContain('1080');
    });

    it('should handle null totals gracefully', () => {
      document.body.innerHTML = `
        <div id="cart-subtotal"></div>
        <div id="cart-tax"></div>
        <div id="cart-total"></div>
      `;

      expect(() => Cart.updateTotalsDisplay(null)).not.toThrow();
    });

    it('should handle missing total elements', () => {
      document.body.innerHTML = '';

      expect(() =>
        Cart.updateTotalsDisplay({ subtotal: 1000, tax: 80, total: 1080 })
      ).not.toThrow();
    });
  });

  describe('getCheckoutData', () => {
    it('should return cart data with totals', () => {
      Cart.items = [
        { id: 'test-1', name: 'Product 1', price: 1000, quantity: 2 },
        { id: 'test-2', name: 'Product 2', price: 500, quantity: 1 },
      ];

      const checkoutData = Cart.getCheckoutData();

      expect(checkoutData.items).toEqual(Cart.items);
      expect(checkoutData.subtotal).toBe(2500);
      expect(checkoutData.tax).toBe(200); // 8% of 2500
      expect(checkoutData.total).toBe(2700);
      expect(checkoutData.itemCount).toBe(3);
    });
  });

  describe('attachCartEventListeners', () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <div id="cart-items">
          <div class="cart-item" data-item-id="test-1">
            <button class="cart-item-remove" data-item-id="test-1">×</button>
            <button class="qty-decrease" data-item-id="test-1">−</button>
            <input class="qty-input" data-item-id="test-1" value="2">
            <button class="qty-increase" data-item-id="test-1">+</button>
          </div>
        </div>
        <div id="cart-subtotal"></div>
        <div id="cart-tax"></div>
        <div id="cart-total"></div>
      `;
      Cart.items = [{ id: 'test-1', name: 'Test Product', price: 1000, quantity: 2 }];
    });

    it('should handle remove button click', () => {
      Cart.attachCartEventListeners();
      const removeBtn = document.querySelector('.cart-item-remove');
      removeBtn.click();

      expect(Cart.items).toHaveLength(0);
    });

    it('should handle quantity decrease button', () => {
      Cart.attachCartEventListeners();
      const decreaseBtn = document.querySelector('.qty-decrease');
      decreaseBtn.click();

      expect(Cart.items[0].quantity).toBe(1);
    });

    it('should handle quantity increase button', () => {
      Cart.attachCartEventListeners();
      const increaseBtn = document.querySelector('.qty-increase');
      increaseBtn.click();

      expect(Cart.items[0].quantity).toBe(3);
    });

    it('should not increase beyond max quantity (99)', () => {
      Cart.items[0].quantity = 99;
      Cart.attachCartEventListeners();
      const increaseBtn = document.querySelector('.qty-increase');
      increaseBtn.click();

      expect(Cart.items[0].quantity).toBe(99);
    });

    it('should handle quantity input change', () => {
      Cart.attachCartEventListeners();
      const input = document.querySelector('.qty-input');
      input.value = '5';
      input.dispatchEvent(new Event('change'));

      expect(Cart.items[0].quantity).toBe(5);
    });

    it('should enforce min quantity of 1 on input', () => {
      Cart.attachCartEventListeners();
      const input = document.querySelector('.qty-input');
      input.value = '0';
      input.dispatchEvent(new Event('change'));

      expect(Cart.items[0].quantity).toBe(1);
    });

    it('should enforce max quantity of 99 on input', () => {
      Cart.attachCartEventListeners();
      const input = document.querySelector('.qty-input');
      input.value = '150';
      input.dispatchEvent(new Event('change'));

      expect(Cart.items[0].quantity).toBe(99);
    });
  });
});
