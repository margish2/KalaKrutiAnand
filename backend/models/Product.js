/**
 * Product Data Model
 * Defines the schema for product catalog items
 */

class Product {
  constructor(data) {
    this.id = data.id || this.generateId();
    this.sku = data.sku || this.generateSKU();
    this.name = data.name;
    this.description = data.description || '';
    this.shortDescription = data.shortDescription || '';
    this.category = data.category; // Reference to Category
    this.subcategory = data.subcategory || '';
    
    // Pricing
    this.price = parseFloat(data.price);
    this.compareAtPrice = data.compareAtPrice ? parseFloat(data.compareAtPrice) : null;
    this.currency = data.currency || 'INR';
    this.discount = data.discount || 0; // Percentage
    
    // Images
    this.images = data.images || []; // Array of image URLs
    this.thumbnail = data.thumbnail || (data.images && data.images[0]) || '';
    
    // Inventory
    this.stockQuantity = parseInt(data.stockQuantity) || 0;
    this.lowStockThreshold = parseInt(data.lowStockThreshold) || 5;
    this.trackInventory = data.trackInventory !== undefined ? data.trackInventory : true;
    this.allowBackorder = data.allowBackorder || false;
    
    // Product attributes
    this.colors = data.colors || [];
    this.sizes = data.sizes || [];
    this.fabrics = data.fabrics || [];
    this.customizable = data.customizable || false;
    
    // SEO & Metadata
    this.tags = data.tags || [];
    this.metaTitle = data.metaTitle || data.name;
    this.metaDescription = data.metaDescription || data.shortDescription;
    
    // Status & Timestamps
    this.status = data.status || 'active'; // active, draft, archived
    this.featured = data.featured || false;
    this.bestseller = data.bestseller || false;
    this.newArrival = data.newArrival || false;
    
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
    
    // Additional fields
    this.weight = data.weight || 0; // in kg
    this.dimensions = data.dimensions || { length: 0, width: 0, height: 0 }; // in cm
    this.vendor = data.vendor || 'Chaniya Choli Couture';
  }

  // Generate unique product ID
  generateId() {
    return 'prod_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Generate SKU (Stock Keeping Unit)
  generateSKU() {
    const prefix = 'CCC'; // Chaniya Choli Couture
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  }

  // Check if product is in stock
  isInStock() {
    if (!this.trackInventory) return true;
    return this.stockQuantity > 0 || this.allowBackorder;
  }

  // Check if stock is low
  isLowStock() {
    if (!this.trackInventory) return false;
    return this.stockQuantity <= this.lowStockThreshold && this.stockQuantity > 0;
  }

  // Get discounted price
  getDiscountedPrice() {
    if (this.discount > 0) {
      return this.price * (1 - this.discount / 100);
    }
    return this.price;
  }

  // Validate product data
  validate() {
    const errors = [];

    if (!this.name || this.name.trim().length === 0) {
      errors.push('Product name is required');
    }

    if (!this.category || this.category.trim().length === 0) {
      errors.push('Product category is required');
    }

    if (this.price === undefined || this.price === null || this.price < 0) {
      errors.push('Valid price is required');
    }

    if (this.stockQuantity < 0) {
      errors.push('Stock quantity cannot be negative');
    }

    if (this.discount < 0 || this.discount > 100) {
      errors.push('Discount must be between 0 and 100');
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
      sku: this.sku,
      name: this.name,
      description: this.description,
      shortDescription: this.shortDescription,
      category: this.category,
      subcategory: this.subcategory,
      price: this.price,
      compareAtPrice: this.compareAtPrice,
      currency: this.currency,
      discount: this.discount,
      discountedPrice: this.getDiscountedPrice(),
      images: this.images,
      thumbnail: this.thumbnail,
      stockQuantity: this.stockQuantity,
      lowStockThreshold: this.lowStockThreshold,
      trackInventory: this.trackInventory,
      allowBackorder: this.allowBackorder,
      inStock: this.isInStock(),
      lowStock: this.isLowStock(),
      colors: this.colors,
      sizes: this.sizes,
      fabrics: this.fabrics,
      customizable: this.customizable,
      tags: this.tags,
      metaTitle: this.metaTitle,
      metaDescription: this.metaDescription,
      status: this.status,
      featured: this.featured,
      bestseller: this.bestseller,
      newArrival: this.newArrival,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      weight: this.weight,
      dimensions: this.dimensions,
      vendor: this.vendor
    };
  }
}

module.exports = Product;
