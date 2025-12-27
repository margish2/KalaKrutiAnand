/**
 * Category Data Model
 * Defines the schema for product categories
 */

class Category {
  constructor(data) {
    this.id = data.id || this.generateId();
    this.name = data.name;
    this.slug = data.slug || this.generateSlug(data.name);
    this.description = data.description || '';
    this.image = data.image || '';
    this.parentId = data.parentId || null; // For subcategories
    this.order = data.order || 0; // Display order
    this.status = data.status || 'active'; // active, inactive
    this.productCount = data.productCount || 0;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  // Generate unique category ID
  generateId() {
    return 'cat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Generate URL-friendly slug
  generateSlug(name) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  // Validate category data
  validate() {
    const errors = [];

    if (!this.name || this.name.trim().length === 0) {
      errors.push('Category name is required');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  // Convert to JSON
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      slug: this.slug,
      description: this.description,
      image: this.image,
      parentId: this.parentId,
      order: this.order,
      status: this.status,
      productCount: this.productCount,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

module.exports = Category;
