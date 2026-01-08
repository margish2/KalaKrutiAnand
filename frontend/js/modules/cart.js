/**
 * Shopping Cart Module
 * Manages cart operations and state
 */

import { Storage } from '../utils/storage.js';
import { Notify } from '../utils/notify.js';
import { Formatter } from '../utils/formatter.js';

export const Cart = {
  items: [],
  TAX_RATE: 0.08, // 8% tax rate

  /**
   * Initialize cart from localStorage
   */
  init() {
    console.log('🛒 Cart module initializing...');

    // Load cart from localStorage
    const savedCart = Storage.get('cart');
    if (savedCart && Array.isArray(savedCart)) {
      this.items = savedCart;
    }

    // Update cart count in UI
    this.updateCartCount();

    // Render cart if on cart page
    this.render();

    console.log(`✅ Cart initialized with ${this.items.length} items`);
  },

  /**
   * Add item to cart
   * @param {Object} item - Product or custom design object
   * @param {number} quantity - Quantity to add (default 1)
   */
  addItem(item, quantity = 1) {
    // Check if item already exists in cart
    const existingIndex = this.items.findIndex((cartItem) => cartItem.id === item.id);

    if (existingIndex > -1) {
      // Update quantity if item exists
      this.items[existingIndex].quantity += quantity;
      Notify.success(`Updated ${item.name} quantity in cart`);
    } else {
      // Add new item with quantity
      this.items.push({
        ...item,
        quantity: quantity,
        addedAt: new Date().toISOString(),
      });
      Notify.success(`${item.name} added to cart!`);
    }

    // Save to localStorage
    this.save();

    // Update UI
    this.updateCartCount();
    this.render();

    console.log(`📦 Added to cart: ${item.name} (qty: ${quantity})`);
  },

  /**
   * Remove item from cart
   * @param {string} itemId - The item ID to remove
   */
  removeItem(itemId) {
    const item = this.items.find((i) => i.id === itemId);

    this.items = this.items.filter((i) => i.id !== itemId);
    this.save();
    this.updateCartCount();
    this.render();

    if (item) {
      Notify.info(`${item.name} removed from cart`);
    }

    console.log(`🗑️ Removed from cart: ${itemId}`);
  },

  /**
   * Update item quantity
   * @param {string} itemId - The item ID
   * @param {number} quantity - New quantity
   */
  updateQuantity(itemId, quantity) {
    const item = this.items.find((i) => i.id === itemId);

    if (!item) return;

    if (quantity <= 0) {
      this.removeItem(itemId);
      return;
    }

    item.quantity = quantity;
    this.save();
    this.render();

    console.log(`📊 Updated quantity for ${itemId}: ${quantity}`);
  },

  /**
   * Calculate cart totals
   * @returns {Object} Object containing subtotal, tax, and total
   */
  calculateTotals() {
    const subtotal = this.items.reduce((sum, item) => {
      return sum + item.price * item.quantity;
    }, 0);

    const tax = subtotal * this.TAX_RATE;
    const total = subtotal + tax;

    return {
      subtotal,
      tax,
      total,
      itemCount: this.items.reduce((sum, item) => sum + item.quantity, 0),
    };
  },

  /**
   * Render cart items to DOM
   */
  render() {
    const cartContainer = document.getElementById('cart-items');
    if (!cartContainer) return; // Not on cart page

    if (this.items.length === 0) {
      cartContainer.innerHTML = `
        <div class="empty-cart">
          <p>Your cart is empty</p>
          <button class="btn btn-primary" onclick="window.location.hash='catalog'">Browse Products</button>
        </div>
      `;

      // Update totals to zero
      this.updateTotalsDisplay({ subtotal: 0, tax: 0, total: 0, itemCount: 0 });
      return;
    }

    // Render cart items
    cartContainer.innerHTML = this.items
      .map(
        (item) => `
      <div class="cart-item" data-item-id="${item.id}">
        <div class="cart-item-image">
          <img src="${item.images?.[0] || '/assets/images/placeholder.jpg'}" 
               alt="${item.name}" 
               onerror="this.src='/assets/images/placeholder.jpg'">
        </div>
        <div class="cart-item-details">
          <h3>${item.name}</h3>
          <p class="cart-item-fabric">${item.fabric || 'Custom'} ${item.pattern ? '• ' + item.pattern : ''}</p>
          <p class="cart-item-price">${Formatter.currency(item.price)}</p>
        </div>
        <div class="cart-item-quantity">
          <button class="qty-btn qty-decrease" data-item-id="${item.id}">−</button>
          <input type="number" 
                 class="qty-input" 
                 value="${item.quantity}" 
                 min="1" 
                 max="99"
                 data-item-id="${item.id}">
          <button class="qty-btn qty-increase" data-item-id="${item.id}">+</button>
        </div>
        <div class="cart-item-total">
          ${Formatter.currency(item.price * item.quantity)}
        </div>
        <button class="cart-item-remove" data-item-id="${item.id}" title="Remove item">
          ×
        </button>
      </div>
    `
      )
      .join('');

    // Attach event listeners
    this.attachCartEventListeners();

    // Update totals display
    const totals = this.calculateTotals();
    this.updateTotalsDisplay(totals);
  },

  /**
   * Attach event listeners to cart buttons
   */
  attachCartEventListeners() {
    // Remove buttons
    document.querySelectorAll('.cart-item-remove').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const itemId = e.target.getAttribute('data-item-id');
        this.removeItem(itemId);
      });
    });

    // Quantity decrease
    document.querySelectorAll('.qty-decrease').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const itemId = e.target.getAttribute('data-item-id');
        const item = this.items.find((i) => i.id === itemId);
        if (item) {
          this.updateQuantity(itemId, item.quantity - 1);
        }
      });
    });

    // Quantity increase
    document.querySelectorAll('.qty-increase').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const itemId = e.target.getAttribute('data-item-id');
        const item = this.items.find((i) => i.id === itemId);
        if (item && item.quantity < 99) {
          this.updateQuantity(itemId, item.quantity + 1);
        }
      });
    });

    // Quantity input
    document.querySelectorAll('.qty-input').forEach((input) => {
      input.addEventListener('change', (e) => {
        const itemId = e.target.getAttribute('data-item-id');
        const newQty = parseInt(e.target.value) || 1;
        this.updateQuantity(itemId, Math.max(1, Math.min(99, newQty)));
      });
    });
  },

  /**
   * Update cart count badge in navigation
   */
  updateCartCount() {
    const badge = document.getElementById('cart-count');
    const totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);

    if (badge) {
      badge.textContent = totalItems;
      badge.style.display = totalItems > 0 ? 'inline-block' : 'none';
    }
  },

  /**
   * Update totals display
   * @param {Object} totals - Totals object from calculateTotals
   */
  updateTotalsDisplay(totals) {
    // Safety check
    if (!totals) {
      console.warn('⚠️ updateTotalsDisplay called with null totals');
      totals = { subtotal: 0, tax: 0, total: 0 };
    }

    const subtotalEl = document.getElementById('cart-subtotal');
    const taxEl = document.getElementById('cart-tax');
    const totalEl = document.getElementById('cart-total');

    if (subtotalEl) subtotalEl.textContent = Formatter.currency(totals.subtotal || 0);
    if (taxEl) taxEl.textContent = Formatter.currency(totals.tax || 0);
    if (totalEl) totalEl.textContent = Formatter.currency(totals.total || 0);
  },

  /**
   * Save cart to localStorage
   */
  save() {
    Storage.set('cart', this.items);
  },

  /**
   * Clear entire cart
   */
  clear() {
    this.items = [];
    this.save();
    this.updateCartCount();
    this.render();
    Notify.info('Cart cleared');
    console.log('🗑️ Cart cleared');
  },

  // Clear entire cart (alias for clear)
  clearCart() {
    this.clear();
  },

  /**
   * Get total price of all items in cart
   * @returns {number} Total price
   */
  getTotal() {
    return this.items.reduce((sum, item) => {
      return sum + (item.price || 0) * (item.quantity || 0);
    }, 0);
  },

  /**
   * Get total item count in cart
   * @returns {number} Total quantity of all items
   */
  getItemCount() {
    return this.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  },

  /**
   * Get cart data for checkout
   * @returns {Object} Cart data with items and totals
   */
  getCheckoutData() {
    const totals = this.calculateTotals();
    return {
      items: this.items,
      ...totals,
    };
  },
};
