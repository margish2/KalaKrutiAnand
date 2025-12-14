/**
 * Mock Database Layer
 * In-memory database for development (replace with MongoDB/PostgreSQL in production)
 */

const Product = require('../models/Product');
const Category = require('../models/Category');
const Inventory = require('../models/Inventory');

class Database {
  constructor() {
    this.products = new Map();
    this.categories = new Map();
    this.inventory = new Map();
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

    console.log('✅ Sample data initialized');
  }

  // Clear all data
  clearAll() {
    this.products.clear();
    this.categories.clear();
    this.inventory.clear();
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
