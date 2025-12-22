/**
 * Mock Database Layer
 * In-memory database for development (replace with MongoDB/PostgreSQL in production)
 */

const Product = require('../models/Product');
const Category = require('../models/Category');
const Inventory = require('../models/Inventory');
const Order = require('../models/Order');
const { notifyOrderStatusChange } = require('../services/notifications');

class Database {
  constructor() {
    this.products = new Map();
    this.categories = new Map();
    this.inventory = new Map();
    this.orders = new Map();
    this.initializeSampleData();
  }

  // ==================== PRODUCTS ====================

  // Create a new product
  createProduct(productData) {
    const product = new Product(productData);
    const validation = product.validate();

    if (!validation.valid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    this.products.set(product.id, product);

    // Create inventory entry
    const inventory = new Inventory({
      productId: product.id,
      sku: product.sku,
      quantity: product.stockQuantity
    });
    this.inventory.set(product.id, inventory);

    return product.toJSON();
  }

  // Get product by ID
  getProduct(productId) {
    const product = this.products.get(productId);
    if (!product) {
      throw new Error('Product not found');
    }
    return product.toJSON();
  }

  // Get product by SKU
  getProductBySKU(sku) {
    const product = Array.from(this.products.values()).find(p => p.sku === sku);
    if (!product) {
      throw new Error('Product not found');
    }
    return product.toJSON();
  }

  // Get all products with optional filtering
  getProducts(filters = {}) {
    let products = Array.from(this.products.values());

    // Filter by category
    if (filters.category) {
      products = products.filter(p => p.category === filters.category);
    }

    // Filter by status
    if (filters.status) {
      products = products.filter(p => p.status === filters.status);
    }

    // Filter by featured/bestseller/newArrival
    if (filters.featured === true) {
      products = products.filter(p => p.featured === true);
    }
    if (filters.bestseller === true) {
      products = products.filter(p => p.bestseller === true);
    }
    if (filters.newArrival === true) {
      products = products.filter(p => p.newArrival === true);
    }

    // Filter by in stock
    if (filters.inStock === true) {
      products = products.filter(p => p.isInStock());
    }

    // Search by name/description
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      products = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm) ||
        p.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      );
    }

    // Sort
    if (filters.sortBy) {
      products.sort((a, b) => {
        switch (filters.sortBy) {
          case 'price-asc':
            return a.price - b.price;
          case 'price-desc':
            return b.price - a.price;
          case 'name-asc':
            return a.name.localeCompare(b.name);
          case 'name-desc':
            return b.name.localeCompare(a.name);
          case 'newest':
            return new Date(b.createdAt) - new Date(a.createdAt);
          case 'oldest':
            return new Date(a.createdAt) - new Date(b.createdAt);
          default:
            return 0;
        }
      });
    }

    // Pagination
    const page = parseInt(filters.page) || 1;
    const limit = parseInt(filters.limit) || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;

    const paginatedProducts = products.slice(startIndex, endIndex);

    return {
      products: paginatedProducts.map(p => p.toJSON()),
      pagination: {
        page,
        limit,
        total: products.length,
        totalPages: Math.ceil(products.length / limit),
        hasMore: endIndex < products.length
      }
    };
  }

  // Update product
  updateProduct(productId, updates) {
    const product = this.products.get(productId);
    if (!product) {
      throw new Error('Product not found');
    }

    // Update fields
    Object.keys(updates).forEach(key => {
      if (key !== 'id' && key !== 'sku' && updates[key] !== undefined) {
        product[key] = updates[key];
      }
    });

    product.updatedAt = new Date().toISOString();

    // Validate updated product
    const validation = product.validate();
    if (!validation.valid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    // Update inventory if stock changed
    if (updates.stockQuantity !== undefined) {
      const inventory = this.inventory.get(productId);
      if (inventory) {
        const diff = updates.stockQuantity - inventory.quantity;
        if (diff > 0) {
          inventory.addStock(diff, 'manual-adjustment');
        } else if (diff < 0) {
          inventory.removeStock(Math.abs(diff), 'manual-adjustment');
        }
      }
    }

    return product.toJSON();
  }

  // Delete product
  deleteProduct(productId) {
    const product = this.products.get(productId);
    if (!product) {
      throw new Error('Product not found');
    }

    this.products.delete(productId);
    this.inventory.delete(productId);

    return { success: true, message: 'Product deleted successfully' };
  }

  // ==================== CATEGORIES ====================

  // Create a new category
  createCategory(categoryData) {
    const category = new Category(categoryData);
    const validation = category.validate();

    if (!validation.valid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    this.categories.set(category.id, category);
    return category.toJSON();
  }

  // Get category by ID
  getCategory(categoryId) {
    const category = this.categories.get(categoryId);
    if (!category) {
      throw new Error('Category not found');
    }
    return category.toJSON();
  }

  // Get all categories
  getCategories() {
    return Array.from(this.categories.values())
      .sort((a, b) => a.order - b.order)
      .map(c => c.toJSON());
  }

  // Update category
  updateCategory(categoryId, updates) {
    const category = this.categories.get(categoryId);
    if (!category) {
      throw new Error('Category not found');
    }

    Object.keys(updates).forEach(key => {
      if (key !== 'id' && updates[key] !== undefined) {
        category[key] = updates[key];
      }
    });

    category.updatedAt = new Date().toISOString();

    const validation = category.validate();
    if (!validation.valid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    return category.toJSON();
  }

  // Delete category
  deleteCategory(categoryId) {
    const category = this.categories.get(categoryId);
    if (!category) {
      throw new Error('Category not found');
    }

    // Check if category has products
    const hasProducts = Array.from(this.products.values()).some(p => p.category === category.name);
    if (hasProducts) {
      throw new Error('Cannot delete category with existing products');
    }

    this.categories.delete(categoryId);
    return { success: true, message: 'Category deleted successfully' };
  }

  // ==================== INVENTORY ====================

  // Get inventory for product
  getInventory(productId) {
    const inventory = this.inventory.get(productId);
    if (!inventory) {
      throw new Error('Inventory not found');
    }
    return inventory.toJSON();
  }

  // Get all inventory
  getAllInventory() {
    return Array.from(this.inventory.values()).map(inv => inv.toJSON());
  }

  // Update inventory
  updateInventory(productId, action, quantity, reason, reference) {
    const inventory = this.inventory.get(productId);
    if (!inventory) {
      throw new Error('Inventory not found');
    }

    let movement;
    switch (action) {
      case 'add':
        movement = inventory.addStock(quantity, reason, reference);
        break;
      case 'remove':
        movement = inventory.removeStock(quantity, reason, reference);
        break;
      case 'reserve':
        movement = inventory.reserveStock(quantity, reference);
        break;
      case 'release':
        movement = inventory.releaseReserved(quantity, reference);
        break;
      default:
        throw new Error('Invalid inventory action');
    }

    // Update product stock quantity
    const product = this.products.get(productId);
    if (product) {
      product.stockQuantity = inventory.quantity;
      product.updatedAt = new Date().toISOString();
    }

    return {
      inventory: inventory.toJSON(),
      movement
    };
  }

  // Get low stock products
  getLowStockProducts() {
    return Array.from(this.products.values())
      .filter(p => p.isLowStock())
      .map(p => p.toJSON());
  }

  // Get out of stock products
  getOutOfStockProducts() {
    return Array.from(this.products.values())
      .filter(p => !p.isInStock() && !p.allowBackorder)
      .map(p => p.toJSON());
  }

  // ==================== ORDERS ====================

  /**
   * Create a new order
   * @param {Object} orderData - Order data
   * @returns {Object} Created order
   */
  createOrder(orderData) {
    const order = new Order(orderData);
    const validation = order.validate();

    if (!validation.valid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    // Calculate totals
    order.calculateTotals();

    this.orders.set(order.id, order);
    console.log(`✅ Order created: ${order.orderNumber}`);

    return order.toJSON();
  }

  /**
   * Get order by ID
   * @param {string} id - Order ID
   * @returns {Object|null} Order data
   */
  getOrder(id) {
    const order = this.orders.get(id);
    return order ? order.toJSON() : null;
  }

  /**
   * Get order by order number
   * @param {string} orderNumber - Order number
   * @returns {Object|null} Order data
   */
  getOrderByNumber(orderNumber) {
    const order = Array.from(this.orders.values())
      .find(o => o.orderNumber === orderNumber);
    return order ? order.toJSON() : null;
  }

  /**
   * Get orders with filters and pagination
   * @param {Object} filters - Filter options
   * @returns {Object} Orders with pagination
   */
  getOrders(filters = {}) {
    let orders = Array.from(this.orders.values());

    // Filter by customer
    if (filters.customerId) {
      orders = orders.filter(o => o.customerId === filters.customerId);
    }

    if (filters.customerEmail) {
      orders = orders.filter(o => o.customerEmail === filters.customerEmail);
    }

    // Filter by status
    if (filters.status) {
      orders = orders.filter(o => o.status === filters.status);
    }

    // Filter by payment status
    if (filters.paymentStatus) {
      orders = orders.filter(o => o.paymentStatus === filters.paymentStatus);
    }

    // Filter by date range
    if (filters.startDate) {
      const startDate = new Date(filters.startDate);
      orders = orders.filter(o => new Date(o.createdAt) >= startDate);
    }

    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      orders = orders.filter(o => new Date(o.createdAt) <= endDate);
    }

    // Search by order number or customer name
    if (filters.search) {
      const query = filters.search.toLowerCase();
      orders = orders.filter(o =>
        o.orderNumber.toLowerCase().includes(query) ||
        o.customerName.toLowerCase().includes(query) ||
        o.customerEmail.toLowerCase().includes(query)
      );
    }

    // Sorting
    const sortBy = filters.sortBy || 'newest';
    orders.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'total-asc':
          return a.total - b.total;
        case 'total-desc':
          return b.total - a.total;
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

    // Pagination
    const page = parseInt(filters.page) || 1;
    const limit = parseInt(filters.limit) || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    const paginatedOrders = orders.slice(startIndex, endIndex);

    return {
      orders: paginatedOrders.map(o => o.toJSON()),
      pagination: {
        page,
        limit,
        total: orders.length,
        totalPages: Math.ceil(orders.length / limit),
        hasMore: endIndex < orders.length
      }
    };
  }

  /**
   * Update order
   * @param {string} id - Order ID
   * @param {Object} updates - Fields to update
   * @returns {Object} Updated order
   */
  updateOrder(id, updates) {
    const order = this.orders.get(id);

    if (!order) {
      throw new Error('Order not found');
    }

    // Update allowed fields
    const allowedFields = [
      'customerName', 'customerPhone', 'customerEmail',
      'shippingAddress', 'billingAddress',
      'shippingMethod', 'trackingNumber', 'carrier',
      'estimatedDelivery', 'paymentStatus', 'paymentId',
      'notes', 'adminNotes', 'metadata'
    ];

    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        order[field] = updates[field];
      }
    });

    order.updatedAt = new Date().toISOString();

    console.log(`✅ Order updated: ${order.orderNumber}`);
    return order.toJSON();
  }

  /**
   * Update order status
   * @param {string} id - Order ID
   * @param {string} newStatus - New status
   * @param {string} message - Optional message
   * @param {string} updatedBy - Who updated
   * @returns {Object} Updated order
   */
  updateOrderStatus(id, newStatus, message = '', updatedBy = 'system') {
    const order = this.orders.get(id);

    if (!order) {
      throw new Error('Order not found');
    }

    const oldStatus = order.status;
    order.updateStatus(newStatus, message, updatedBy);

    console.log(`✅ Order status updated: ${order.orderNumber} -> ${newStatus}`);
    
    // Send notification asynchronously (don't wait for it)
    notifyOrderStatusChange(order.toJSON(), oldStatus, newStatus).catch(err => {
      console.error('Failed to send notification:', err);
    });
    
    return order.toJSON();
  }

  /**
   * Add tracking to order
   * @param {string} id - Order ID
   * @param {string} trackingNumber - Tracking number
   * @param {string} carrier - Carrier name
   * @returns {Object} Updated order
   */
  addOrderTracking(id, trackingNumber, carrier) {
    const order = this.orders.get(id);

    if (!order) {
      throw new Error('Order not found');
    }

    order.addTracking(trackingNumber, carrier);

    console.log(`✅ Tracking added to order: ${order.orderNumber}`);
    return order.toJSON();
  }

  /**
   * Cancel order
   * @param {string} id - Order ID
   * @param {string} reason - Cancellation reason
   * @param {string} cancelledBy - Who cancelled
   * @returns {Object} Cancelled order
   */
  cancelOrder(id, reason = '', cancelledBy = 'customer') {
    const order = this.orders.get(id);

    if (!order) {
      throw new Error('Order not found');
    }

    if (!order.canCancel()) {
      throw new Error(`Order cannot be cancelled (status: ${order.status})`);
    }

    order.updateStatus('cancelled', reason || 'Order cancelled by customer', cancelledBy);

    console.log(`✅ Order cancelled: ${order.orderNumber}`);
    return order.toJSON();
  }

  /**
   * Get customer order history
   * @param {string} customerId - Customer ID or email
   * @returns {Array} Customer orders
   */
  getCustomerOrders(customerId) {
    return Array.from(this.orders.values())
      .filter(o => o.customerId === customerId || o.customerEmail === customerId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(o => o.toJSON());
  }

  /**
   * Get order statistics
   * @returns {Object} Order stats
   */
  getOrderStats() {
    const orders = Array.from(this.orders.values());

    return {
      totalOrders: orders.length,
      pendingOrders: orders.filter(o => o.status === 'pending').length,
      confirmedOrders: orders.filter(o => o.status === 'confirmed').length,
      processingOrders: orders.filter(o => o.status === 'processing').length,
      shippedOrders: orders.filter(o => o.status === 'shipped').length,
      deliveredOrders: orders.filter(o => o.status === 'delivered').length,
      cancelledOrders: orders.filter(o => o.status === 'cancelled').length,
      totalRevenue: orders
        .filter(o => o.paymentStatus === 'paid')
        .reduce((sum, o) => sum + o.total, 0),
      averageOrderValue: orders.length > 0
        ? Math.round(orders.reduce((sum, o) => sum + o.total, 0) / orders.length)
        : 0
    };
  }

  // ==================== UTILITIES ====================

  // Search products
  searchProducts(query, filters = {}) {
    return this.getProducts({ ...filters, search: query });
  }

  // Get product stats
  getStats() {
    const products = Array.from(this.products.values());
    return {
      totalProducts: products.length,
      activeProducts: products.filter(p => p.status === 'active').length,
      inStockProducts: products.filter(p => p.isInStock()).length,
      lowStockProducts: products.filter(p => p.isLowStock()).length,
      outOfStockProducts: products.filter(p => !p.isInStock()).length,
      totalCategories: this.categories.size,
      totalValue: products.reduce((sum, p) => sum + (p.price * p.stockQuantity), 0)
    };
  }

  // Initialize sample data
  initializeSampleData() {
    // Sample categories
    const categories = [
      { name: 'Chaniya Choli', description: 'Traditional Gujarati attire' },
      { name: 'Lehenga', description: 'Elegant festive wear' },
      { name: 'Sarees', description: 'Classic Indian wear' },
      { name: 'Accessories', description: 'Jewelry and accessories' }
    ];

    categories.forEach(cat => {
      try {
        this.createCategory(cat);
      } catch (error) {
        console.error('Error creating sample category:', error.message);
      }
    });

    // Sample test order for tracking
    // Use relative dates to keep test data fresh
    const now = Date.now();
    const twoDaysAgo = new Date(now - 2 * 24 * 60 * 60 * 1000);
    const oneDayAgo = new Date(now - 1 * 24 * 60 * 60 * 1000);
    const ESTIMATED_DELIVERY_DAYS = 5;
    
    const testOrder = {
      id: 'ord_test_1234567890',
      orderNumber: 'KA-251222-5146',
      customerId: null,
      customerEmail: 'test@email.com',
      customerName: 'Test Customer',
      customerPhone: '+91 98765 43210',
      items: [
        {
          productId: 'prod_1',
          sku: 'CC-001',
          name: 'Red & Gold Chaniya Choli',
          price: 9914,
          quantity: 1,
          subtotal: 9914,
          image: '/images/products/chaniya-choli-1.jpg'
        }
      ],
      subtotal: 9914,
      tax: 1785, // 18% GST on subtotal
      shippingCost: 200,
      discount: 0,
      total: 11899,
      currency: 'INR',
      shippingAddress: {
        name: 'Test Customer',
        address: '123 Sample Street',
        city: 'Ahmedabad',
        state: 'Gujarat',
        postalCode: '380001',
        country: 'India',
        phone: '+91 98765 43210'
      },
      billingAddress: null,
      shippingMethod: 'standard',
      trackingNumber: 'TRACK123456789',
      carrier: 'BlueDart',
      estimatedDelivery: new Date(now + ESTIMATED_DELIVERY_DAYS * 24 * 60 * 60 * 1000).toISOString(),
      actualDelivery: null,
      paymentMethod: 'upi',
      paymentStatus: 'paid',
      paymentId: 'pay_test_123456',
      paidAt: new Date(twoDaysAgo.getTime() + 30 * 60 * 1000).toISOString(), // 30 mins after order
      status: 'shipped',
      timeline: [
        {
          status: 'pending',
          timestamp: twoDaysAgo.toISOString(),
          message: 'Order placed',
          updatedBy: 'customer'
        },
        {
          status: 'confirmed',
          timestamp: new Date(twoDaysAgo.getTime() + 30 * 60 * 1000).toISOString(), // 30 mins later
          message: 'Payment confirmed',
          updatedBy: 'system'
        },
        {
          status: 'processing',
          timestamp: new Date(twoDaysAgo.getTime() + 4 * 60 * 60 * 1000).toISOString(), // 4 hours later
          message: 'Order is being processed',
          updatedBy: 'admin'
        },
        {
          status: 'shipped',
          timestamp: oneDayAgo.toISOString(),
          message: 'Order shipped via BlueDart',
          updatedBy: 'admin'
        }
      ],
      notes: 'Please deliver before 6 PM',
      adminNotes: 'Test order for tracking system',
      source: 'website',
      createdAt: twoDaysAgo.toISOString(),
      updatedAt: oneDayAgo.toISOString(),
      cancelledAt: null,
      metadata: {
        testOrder: true
      }
    };

    try {
      this.createOrder(testOrder);
      console.log('✅ Test order created: KA-251222-5146');
    } catch (error) {
      console.error('Error creating test order:', error.message);
    }

    console.log('✅ Sample data initialized');
  }

  // Clear all data
  clearAll() {
    this.products.clear();
    this.categories.clear();
    this.inventory.clear();
    this.orders.clear();
    console.log('🗑️ All data cleared');
  }

  // Export data (for backup/migration)
  exportData() {
    return {
      products: Array.from(this.products.values()).map(p => p.toJSON()),
      categories: Array.from(this.categories.values()).map(c => c.toJSON()),
      inventory: Array.from(this.inventory.values()).map(i => i.toJSON()),
      exportedAt: new Date().toISOString()
    };
  }

  // Import data (for backup/migration)
  importData(data) {
    if (data.categories) {
      data.categories.forEach(cat => {
        const category = new Category(cat);
        this.categories.set(category.id, category);
      });
    }

    if (data.products) {
      data.products.forEach(prod => {
        const product = new Product(prod);
        this.products.set(product.id, product);
      });
    }

    if (data.inventory) {
      data.inventory.forEach(inv => {
        const inventory = new Inventory(inv);
        this.inventory.set(inventory.productId, inventory);
      });
    }

    console.log('📥 Data imported successfully');
  }
}

// Singleton instance
const db = new Database();

module.exports = db;
