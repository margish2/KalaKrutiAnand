/**
 * Inventory Data Model
 * Manages stock levels and inventory movements
 */

class Inventory {
  constructor(data) {
    this.id = data.id || this.generateId();
    this.productId = data.productId;
    this.sku = data.sku;
    this.quantity = parseInt(data.quantity) || 0;
    this.reserved = parseInt(data.reserved) || 0; // Items in carts/pending orders
    this.available = this.quantity - this.reserved;
    this.location = data.location || 'main-warehouse';
    this.lastRestocked = data.lastRestocked || null;
    this.movements = data.movements || []; // History of stock changes
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  // Generate unique inventory ID
  generateId() {
    return 'inv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Add stock
  addStock(quantity, reason = 'restock', reference = null) {
    const movement = {
      id: Date.now().toString(),
      type: 'in',
      quantity: parseInt(quantity),
      reason,
      reference,
      timestamp: new Date().toISOString(),
      previousQuantity: this.quantity,
      newQuantity: this.quantity + parseInt(quantity)
    };

    this.quantity += parseInt(quantity);
    this.available = this.quantity - this.reserved;
    this.lastRestocked = new Date().toISOString();
    this.updatedAt = new Date().toISOString();
    this.movements.push(movement);

    return movement;
  }

  // Remove stock
  removeStock(quantity, reason = 'sale', reference = null) {
    if (this.available < parseInt(quantity)) {
      throw new Error('Insufficient stock available');
    }

    const movement = {
      id: Date.now().toString(),
      type: 'out',
      quantity: parseInt(quantity),
      reason,
      reference,
      timestamp: new Date().toISOString(),
      previousQuantity: this.quantity,
      newQuantity: this.quantity - parseInt(quantity)
    };

    this.quantity -= parseInt(quantity);
    this.available = this.quantity - this.reserved;
    this.updatedAt = new Date().toISOString();
    this.movements.push(movement);

    return movement;
  }

  // Reserve stock (for cart/checkout)
  reserveStock(quantity, reference = null) {
    if (this.available < parseInt(quantity)) {
      throw new Error('Insufficient stock to reserve');
    }

    this.reserved += parseInt(quantity);
    this.available = this.quantity - this.reserved;
    this.updatedAt = new Date().toISOString();

    const movement = {
      id: Date.now().toString(),
      type: 'reserve',
      quantity: parseInt(quantity),
      reason: 'cart-reservation',
      reference,
      timestamp: new Date().toISOString()
    };

    this.movements.push(movement);
    return movement;
  }

  // Release reserved stock (cart abandoned/order cancelled)
  releaseReserved(quantity, reference = null) {
    this.reserved = Math.max(0, this.reserved - parseInt(quantity));
    this.available = this.quantity - this.reserved;
    this.updatedAt = new Date().toISOString();

    const movement = {
      id: Date.now().toString(),
      type: 'release',
      quantity: parseInt(quantity),
      reason: 'reservation-released',
      reference,
      timestamp: new Date().toISOString()
    };

    this.movements.push(movement);
    return movement;
  }

  // Get stock movement history
  getMovementHistory(limit = 50) {
    return this.movements
      .slice(-limit)
      .reverse();
  }

  // Validate inventory data
  validate() {
    const errors = [];

    if (!this.productId) {
      errors.push('Product ID is required');
    }

    if (!this.sku) {
      errors.push('SKU is required');
    }

    if (this.quantity < 0) {
      errors.push('Quantity cannot be negative');
    }

    if (this.reserved < 0) {
      errors.push('Reserved quantity cannot be negative');
    }

    if (this.reserved > this.quantity) {
      errors.push('Reserved quantity cannot exceed total quantity');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // Convert to JSON
  toJSON() {
    return {
      id: this.id,
      productId: this.productId,
      sku: this.sku,
      quantity: this.quantity,
      reserved: this.reserved,
      available: this.available,
      location: this.location,
      lastRestocked: this.lastRestocked,
      movementCount: this.movements.length,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Inventory;
