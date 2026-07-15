/**
 * PostgreSQL Database Layer using Sequelize ORM
 * Production-ready database implementation with connection pooling and transactions
 */

const { Op } = require('sequelize');
const { sequelize } = require('../config/database');
const { Product, Category, Inventory, Order } = require('../models/sequelize');
const { notifyOrderStatusChange } = require('../services/notifications');

class Database {
  constructor() {
    // Database connection is managed by Sequelize config
  }

  // Normalize persisted order shape for API/test compatibility
  mapOrderForApi(order) {
    const data = order?.toJSON ? order.toJSON() : order;

    return {
      ...data,
      customerId: data.customerId || data.userId || null,
      customerEmail: data.customerEmail || data.email || data.customer?.email || '',
      customerName: data.customerName || data.customer?.name || '',
      customerPhone: data.customerPhone || data.customer?.phone || '',
      shippingCost: data.shippingCost !== undefined ? data.shippingCost : (data.shipping ?? 0),
    };
  }

  // Normalize incoming payload so legacy and current clients both work
  normalizeOrderInput(orderData = {}) {
    const items = Array.isArray(orderData.items) ? orderData.items : [];
    const subtotal =
      orderData.subtotal !== undefined
        ? Number(orderData.subtotal)
        : items.reduce(
            (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
            0
          );
    const shipping =
      orderData.shipping !== undefined
        ? Number(orderData.shipping)
        : Number(orderData.shippingCost || 0);
    const tax = Number(orderData.tax || 0);
    const discount = Number(orderData.discount || 0);
    const total =
      orderData.total !== undefined
        ? Number(orderData.total)
        : Math.max(0, subtotal + shipping + tax - discount);

    const customer = orderData.customer || {
      name: orderData.customerName || orderData.shippingAddress?.name || '',
      email: orderData.customerEmail || orderData.email || '',
      phone: orderData.customerPhone || orderData.shippingAddress?.phone || '',
    };

    return {
      ...orderData,
      userId: orderData.userId || orderData.customerId || null,
      email: orderData.email || orderData.customerEmail || customer.email,
      customer,
      items,
      subtotal,
      shipping,
      tax,
      discount,
      total,
      shippingAddress: orderData.shippingAddress || {},
    };
  }

  validateOrderInput(orderData = {}) {
    const errors = [];

    const email = orderData.email || orderData.customerEmail || orderData.customer?.email;
    if (!email || !String(email).includes('@')) {
      errors.push('Valid customer email is required');
    }

    if (!Array.isArray(orderData.items) || orderData.items.length === 0) {
      errors.push('Order must include at least one item');
    }

    if (Number(orderData.total || 0) <= 0) {
      errors.push('Order total must be greater than 0');
    }

    if (!orderData.shippingAddress || !orderData.shippingAddress.address) {
      errors.push('Shipping address is required');
    }

    return errors;
  }

  // ==================== PRODUCTS ====================

  // Create a new product
  async createProduct(productData) {
    const transaction = await sequelize.transaction();

    try {
      // Generate SKU if not provided
      if (!productData.sku) {
        productData.sku = this.generateSKU();
      }

      // Create product
      const product = await Product.create(productData, { transaction });

      // Create inventory entry
      await Inventory.create(
        {
          productId: product.id,
          sku: product.sku,
          quantity: product.stockQuantity || 0,
          available: product.stockQuantity || 0,
          reserved: 0,
        },
        { transaction }
      );

      await transaction.commit();
      return product.toJSON();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Get product by ID
  async getProduct(productId) {
    const product = await Product.findByPk(productId, {
      include: [{ model: Inventory, as: 'inventory' }],
    });

    if (!product) {
      throw new Error('Product not found');
    }

    return product.toJSON();
  }

  // Get product by SKU
  async getProductBySKU(sku) {
    const product = await Product.findOne({
      where: { sku },
      include: [{ model: Inventory, as: 'inventory' }],
    });

    if (!product) {
      throw new Error('Product not found');
    }

    return product.toJSON();
  }

  // Get all products with optional filtering
  async getProducts(filters = {}) {
    const where = {};

    // Filter by category
    if (filters.category) {
      where.category = filters.category;
    }

    // Filter by status
    if (filters.status) {
      where.status = filters.status;
    } else {
      // Default to active only
      where.status = 'active';
    }

    // Filter by featured/bestseller/newArrival
    if (filters.featured === true) {
      where.featured = true;
    }
    if (filters.bestseller === true) {
      where.bestseller = true;
    }
    if (filters.newArrival === true) {
      where.newArrival = true;
    }

    // Filter by in stock
    if (filters.inStock === true) {
      where.stockQuantity = { [Op.gt]: 0 };
    }

    // Search by name/description/tags
    if (filters.search) {
      const searchTerm = `%${filters.search}%`;
      where[Op.or] = [
        { name: { [Op.iLike]: searchTerm } },
        { description: { [Op.iLike]: searchTerm } },
        { tags: { [Op.contains]: [filters.search] } },
      ];
    }

    // Price range filter
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.price = {};
      if (filters.minPrice !== undefined) {
        where.price[Op.gte] = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        where.price[Op.lte] = filters.maxPrice;
      }
    }

    // Sorting
    let order = [];
    if (filters.sortBy) {
      switch (filters.sortBy) {
        case 'price-asc':
          order.push(['price', 'ASC']);
          break;
        case 'price-desc':
          order.push(['price', 'DESC']);
          break;
        case 'name-asc':
          order.push(['name', 'ASC']);
          break;
        case 'name-desc':
          order.push(['name', 'DESC']);
          break;
        case 'newest':
          order.push(['created_at', 'DESC']);
          break;
        case 'oldest':
          order.push(['created_at', 'ASC']);
          break;
        default:
          order.push(['created_at', 'DESC']);
      }
    } else {
      order.push(['created_at', 'DESC']);
    }

    // Pagination
    const page = parseInt(filters.page) || 1;
    const limit = parseInt(filters.limit) || 20;
    const offset = (page - 1) * limit;

    const { rows: products, count } = await Product.findAndCountAll({
      where,
      order,
      limit,
      offset,
      include: [{ model: Inventory, as: 'inventory' }],
    });

    return {
      products: products.map((p) => p.toJSON()),
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
        hasMore: offset + products.length < count,
      },
    };
  }

  // Update product
  async updateProduct(productId, updates) {
    const transaction = await sequelize.transaction();

    try {
      const product = await Product.findByPk(productId, { transaction });

      if (!product) {
        throw new Error('Product not found');
      }

      const oldQuantity = product.stockQuantity;

      // Update product
      await product.update(updates, { transaction });

      // Update inventory if stock quantity changed
      if (updates.stockQuantity !== undefined && updates.stockQuantity !== oldQuantity) {
        const inventory = await Inventory.findOne({
          where: { productId },
          transaction,
        });

        if (inventory) {
          const diff = updates.stockQuantity - oldQuantity;
          await inventory.update(
            {
              quantity: inventory.quantity + diff,
              available: inventory.available + diff,
            },
            { transaction }
          );
        }
      }

      await transaction.commit();
      return product.toJSON();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Delete product
  async deleteProduct(productId) {
    const transaction = await sequelize.transaction();

    try {
      const product = await Product.findByPk(productId, { transaction });

      if (!product) {
        throw new Error('Product not found');
      }

      // Soft delete - set status to archived
      await product.update({ status: 'archived' }, { transaction });

      await transaction.commit();
      return { success: true, message: 'Product archived successfully' };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // ==================== CATEGORIES ====================

  // Create a new category
  async createCategory(categoryData) {
    // Generate slug if not provided
    if (!categoryData.slug) {
      categoryData.slug = categoryData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }

    const category = await Category.create(categoryData);
    return category.toJSON();
  }

  // Get category by ID
  async getCategory(categoryId) {
    const category = await Category.findByPk(categoryId);

    if (!category) {
      throw new Error('Category not found');
    }

    return category.toJSON();
  }

  // Get all categories
  async getCategories() {
    const categories = await Category.findAll({
      where: { active: true },
      order: [
        ['displayOrder', 'ASC'],
        ['name', 'ASC'],
      ],
    });

    return categories.map((c) => c.toJSON());
  }

  // Update category
  async updateCategory(categoryId, updates) {
    const category = await Category.findByPk(categoryId);

    if (!category) {
      throw new Error('Category not found');
    }

    // Update slug if name changed
    if (updates.name && !updates.slug) {
      updates.slug = updates.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }

    await category.update(updates);
    return category.toJSON();
  }

  // Delete category
  async deleteCategory(categoryId) {
    const category = await Category.findByPk(categoryId);

    if (!category) {
      throw new Error('Category not found');
    }

    // Soft delete
    await category.update({ active: false });

    return { success: true, message: 'Category deleted successfully' };
  }

  // ==================== INVENTORY ====================

  // Get inventory for a product
  async getInventory(productId) {
    const inventory = await Inventory.findOne({
      where: { productId },
    });

    if (!inventory) {
      throw new Error('Inventory not found');
    }

    return inventory.toJSON();
  }

  // Get all inventory
  async getAllInventory() {
    const inventory = await Inventory.findAll({
      include: [{ model: Product }],
    });

    return inventory.map((i) => i.toJSON());
  }

  // Update inventory
  async updateInventory(productId, action, quantity, reason, reference) {
    const transaction = await sequelize.transaction();

    try {
      const inventory = await Inventory.findOne({
        where: { productId },
        transaction,
      });

      if (!inventory) {
        throw new Error('Inventory not found');
      }

      let newQuantity = inventory.quantity;
      let newAvailable = inventory.available;
      let newReserved = inventory.reserved;

      switch (action) {
        case 'add':
          newQuantity += quantity;
          newAvailable += quantity;
          break;
        case 'remove':
          newQuantity -= quantity;
          newAvailable -= quantity;
          break;
        case 'reserve':
          newAvailable -= quantity;
          newReserved += quantity;
          break;
        case 'release':
          newAvailable += quantity;
          newReserved -= quantity;
          break;
        case 'set':
          newQuantity = quantity;
          newAvailable = quantity - newReserved;
          break;
      }

      await inventory.update(
        {
          quantity: Math.max(0, newQuantity),
          available: Math.max(0, newAvailable),
          reserved: Math.max(0, newReserved),
          lastRestocked: action === 'add' ? new Date() : inventory.lastRestocked,
        },
        { transaction }
      );

      // Update product stock quantity
      const product = await Product.findByPk(productId, { transaction });
      if (product) {
        await product.update({ stockQuantity: Math.max(0, newQuantity) }, { transaction });
      }

      await transaction.commit();
      return inventory.toJSON();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Get low stock products
  async getLowStockProducts() {
    const products = await Product.findAll({
      where: {
        [Op.and]: [
          sequelize.where(
            sequelize.col('stock_quantity'),
            Op.lte,
            sequelize.col('low_stock_threshold')
          ),
          { stockQuantity: { [Op.gt]: 0 } },
          { trackInventory: true },
        ],
      },
      include: [{ model: Inventory, as: 'inventory' }],
    });

    return products.map((p) => p.toJSON());
  }

  // Get out of stock products
  async getOutOfStockProducts() {
    const products = await Product.findAll({
      where: {
        stockQuantity: 0,
        trackInventory: true,
      },
      include: [{ model: Inventory, as: 'inventory' }],
    });

    return products.map((p) => p.toJSON());
  }

  // ==================== ORDERS ====================

  // Create a new order
  async createOrder(orderData) {
    const transaction = await sequelize.transaction();

    try {
      const validationErrors = this.validateOrderInput(orderData);
      if (validationErrors.length > 0) {
        throw new Error(validationErrors[0]);
      }

      const normalizedOrder = this.normalizeOrderInput(orderData);

      // Generate order number
      if (!normalizedOrder.orderNumber) {
        normalizedOrder.orderNumber = this.generateOrderNumber();
      }

      // Create order
      const order = await Order.create(normalizedOrder, { transaction });

      // Reserve inventory for ordered items when inventory records exist.
      for (const item of normalizedOrder.items) {
        const inventory = await Inventory.findOne({
          where: { productId: item.productId },
          transaction,
        });

        if (inventory) {
          await this.updateInventory(
            item.productId,
            'reserve',
            item.quantity,
            'Order created',
            order.id
          );
        }
      }

      await transaction.commit();

      // Send notifications (async, don't wait)
      notifyOrderStatusChange(order.id, 'pending', normalizedOrder.email).catch(console.error);

      return this.mapOrderForApi(order);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Get order by ID
  async getOrder(id) {
    const order = await Order.findByPk(id);

    if (!order) {
      throw new Error('Order not found');
    }

    return this.mapOrderForApi(order);
  }

  // Get order by order number
  async getOrderByNumber(orderNumber) {
    const order = await Order.findOne({
      where: { orderNumber },
    });

    if (!order) {
      throw new Error('Order not found');
    }

    return this.mapOrderForApi(order);
  }

  // Get orders with filters
  async getOrders(filters = {}) {
    const where = {};

    if (filters.userId || filters.customerId) {
      where.userId = filters.userId || filters.customerId;
    }

    if (filters.email || filters.customerEmail) {
      where.email = filters.email || filters.customerEmail;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.paymentStatus) {
      where.paymentStatus = filters.paymentStatus;
    }

    // Date range
    if (filters.startDate || filters.endDate) {
      where.created_at = {};
      if (filters.startDate) {
        where.created_at[Op.gte] = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.created_at[Op.lte] = new Date(filters.endDate);
      }
    }

    // Pagination
    const page = parseInt(filters.page) || 1;
    const limit = parseInt(filters.limit) || 20;
    const offset = (page - 1) * limit;

    const { rows: orders, count } = await Order.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });

    return {
      orders: orders.map((o) => this.mapOrderForApi(o)),
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
        hasMore: offset + orders.length < count,
      },
    };
  }

  // Update order
  async updateOrder(id, updates) {
    const transaction = await sequelize.transaction();

    try {
      const order = await Order.findByPk(id, { transaction });

      if (!order) {
        throw new Error('Order not found');
      }

      const oldStatus = order.status;

      // Set timestamp based on status change
      if (updates.status && updates.status !== oldStatus) {
        const statusField = `${updates.status}At`;
        if (['confirmed', 'shipped', 'delivered', 'cancelled'].includes(updates.status)) {
          updates[statusField] = new Date();
        }
      }

      await order.update(updates, { transaction });

      // Handle inventory on status change
      if (updates.status === 'cancelled' || updates.status === 'refunded') {
        // Release reserved inventory
        for (const item of order.items) {
          await this.updateInventory(
            item.productId,
            'release',
            item.quantity,
            `Order ${updates.status}`,
            order.id
          );
        }
      } else if (updates.status === 'confirmed') {
        // Actually deduct inventory (convert from reserved to removed)
        for (const item of order.items) {
          const inventory = await Inventory.findOne({
            where: { productId: item.productId },
            transaction,
          });

          if (inventory) {
            await inventory.update(
              {
                quantity: inventory.quantity - item.quantity,
                reserved: inventory.reserved - item.quantity,
              },
              { transaction }
            );
          }
        }
      }

      await transaction.commit();

      // Send notifications
      if (updates.status && updates.status !== oldStatus) {
        notifyOrderStatusChange(order.id, updates.status, order.email).catch(console.error);
      }

      return this.mapOrderForApi(order);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Update order status (compatibility wrapper used by routes/tests)
  async updateOrderStatus(id, status, message = '', updatedBy = 'system') {
    return this.updateOrder(id, { status, notes: message, updatedBy });
  }

  // Get customer orders (compatibility wrapper used by routes)
  async getCustomerOrders(customerId) {
    const result = await this.getOrders({ userId: customerId });
    return result.orders;
  }

  // Add tracking details (compatibility wrapper used by routes)
  async addOrderTracking(id, trackingNumber, carrier) {
    return this.updateOrder(id, {
      trackingNumber,
      carrier,
      status: 'shipped',
      shippedAt: new Date(),
    });
  }

  // Cancel order (compatibility wrapper used by routes)
  async cancelOrder(id, reason = '', cancelledBy = 'customer') {
    return this.updateOrder(id, {
      status: 'cancelled',
      notes: reason,
      cancelledBy,
      cancelledAt: new Date(),
    });
  }

  // Order stats summary (used by admin dashboard and tests)
  async getOrderStats() {
    const orders = await Order.findAll();

    const stats = {
      totalOrders: orders.length,
      pendingOrders: 0,
      confirmedOrders: 0,
      processingOrders: 0,
      shippedOrders: 0,
      deliveredOrders: 0,
      cancelledOrders: 0,
      totalRevenue: 0,
    };

    for (const order of orders) {
      const data = order.toJSON();

      if (data.status === 'pending') stats.pendingOrders += 1;
      if (data.status === 'confirmed') stats.confirmedOrders += 1;
      if (data.status === 'processing') stats.processingOrders += 1;
      if (data.status === 'shipped') stats.shippedOrders += 1;
      if (data.status === 'delivered') stats.deliveredOrders += 1;
      if (data.status === 'cancelled') stats.cancelledOrders += 1;

      stats.totalRevenue += Number(data.total || 0);
    }

    return stats;
  }

  // Delete/Cancel order
  async deleteOrder(id) {
    return this.updateOrder(id, { status: 'cancelled' });
  }

  // Clear orders (used by integration tests)
  async clearOrders() {
    await Order.destroy({ where: {} });
    return { success: true };
  }

  // Update order with payment screenshot (customer uploads)
  async submitPaymentScreenshot(orderId, screenshotUrl) {
    const transaction = await sequelize.transaction();

    try {
      const order = await Order.findByPk(orderId, { transaction });

      if (!order) {
        throw new Error('Order not found');
      }

      await order.update(
        {
          paymentScreenshotUrl: screenshotUrl,
          paymentStatus: 'screenshot_submitted',
          updated_at: new Date(),
        },
        { transaction }
      );

      await transaction.commit();
      return order.toJSON();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // Verify Zelle payment (admin action)
  async verifyZellePayment(orderId, zelleTransactionId, adminId = 'admin') {
    const transaction = await sequelize.transaction();

    try {
      const order = await Order.findByPk(orderId, { transaction });

      if (!order) {
        throw new Error('Order not found');
      }

      const now = new Date();

      await order.update(
        {
          zelleTransactionId,
          paymentId: zelleTransactionId,
          paymentStatus: 'payment_verified',
          paymentVerifiedBy: adminId,
          paymentVerifiedAt: now,
          paidAt: now,
          status: order.status === 'pending' ? 'processing' : order.status,
          updated_at: now,
        },
        { transaction }
      );

      await transaction.commit();

      // Send confirmation email to customer
      const orderData = order.toJSON();
      notifyOrderStatusChange(orderData, null, 'payment_verified').catch(console.error);

      return orderData;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // ==================== HELPER METHODS ====================

  // Generate SKU
  generateSKU() {
    const prefix = 'CCC';
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  }

  // Generate order number
  generateOrderNumber() {
    const prefix = 'ORD';
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 6).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  }

  // Initialize sample data (optional - called from server.js)
  async initializeSampleData() {
    const productCount = await Product.count();

    if (productCount === 0) {
      console.log('ℹ  No products found. Database is empty. You may want to seed the database.');
    }
  }
}

// Export singleton instance
module.exports = new Database();
