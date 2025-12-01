// Admin Panel Module
// Handles admin authentication, product CRUD operations

import { Storage } from '../utils/storage.js';
import { API } from '../utils/api.js';

const Admin = {
  currentProducts: [],
  editingProductId: null,

  // Initialize admin panel
  async init() {
    // Check authentication
    if (!this.checkAuth()) {
      window.location.href = 'admin-login.html';
      return;
    }

    // Display admin username
    const username = Storage.get('adminUsername');
    document.getElementById('admin-username').textContent = username || 'Admin';

    // Load products
    await this.loadProducts();

    // Setup event listeners
    this.setupEventListeners();

    // Update dashboard stats
    this.updateDashboardStats();

    // Render products table
    this.renderProductsTable();
  },

  // Check if admin is authenticated
  checkAuth() {
    const isLoggedIn = Storage.get('adminLoggedIn');
    const loginTime = Storage.get('adminLoginTime');

    // Check if logged in and session is less than 24 hours old
    if (!isLoggedIn) return false;

    const hoursSinceLogin = (Date.now() - loginTime) / (1000 * 60 * 60);
    if (hoursSinceLogin > 24) {
      this.logout();
      return false;
    }

    return true;
  },

  // Logout admin
  logout() {
    Storage.remove('adminLoggedIn');
    Storage.remove('adminUsername');
    Storage.remove('adminLoginTime');
    window.location.href = 'admin-login.html';
  },

  // Load products from data file
  async loadProducts() {
    try {
      const data = await API.getProducts();
      this.currentProducts = data.products || [];
      console.log(`📦 Loaded ${this.currentProducts.length} products`);
    } catch (error) {
      console.error('Failed to load products:', error);
      alert('Failed to load products. Please refresh the page.');
    }
  },

  // Setup event listeners
  setupEventListeners() {
    // Sidebar navigation
    document.querySelectorAll('.nav-item').forEach((item) => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const section = e.target.dataset.section;
        this.switchSection(section);
      });
    });

    // Logout button
    document.getElementById('logout-btn').addEventListener('click', () => {
      if (confirm('Are you sure you want to logout?')) {
        this.logout();
      }
    });

    // Add product button
    document.getElementById('add-product-btn').addEventListener('click', () => {
      this.showProductForm();
    });

    // Cancel form buttons
    document.getElementById('cancel-form-btn').addEventListener('click', () => {
      this.hideProductForm();
    });
    document.getElementById('cancel-form-btn-2').addEventListener('click', () => {
      this.hideProductForm();
    });

    // Product form submission
    document.getElementById('product-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveProduct();
    });

    // Search products
    document.getElementById('product-search-admin').addEventListener('input', (e) => {
      this.searchProducts(e.target.value);
    });

    // Filter by category
    document.getElementById('filter-category').addEventListener('change', (e) => {
      this.filterByCategory(e.target.value);
    });
  },

  // Switch between sections
  switchSection(section) {
    // Update navigation
    document.querySelectorAll('.nav-item').forEach((item) => {
      item.classList.remove('active');
    });
    document.querySelector(`[data-section="${section}"]`).classList.add('active');

    // Update sections
    document.querySelectorAll('.admin-section').forEach((sec) => {
      sec.classList.remove('active');
    });
    document.getElementById(`section-${section}`).classList.add('active');

    // Update page title and buttons
    const titles = {
      dashboard: 'Dashboard',
      products: 'Products Management',
      orders: 'Orders Management',
      settings: 'Settings',
    };
    document.getElementById('page-title').textContent = titles[section] || section;

    // Show/hide add product button
    const addBtn = document.getElementById('add-product-btn');
    addBtn.style.display = section === 'products' ? 'block' : 'none';
  },

  // Update dashboard statistics
  updateDashboardStats() {
    const total = this.currentProducts.length;
    const inStock = this.currentProducts.filter((p) => p.stockQuantity > 5).length;
    const lowStock = this.currentProducts.filter(
      (p) => p.stockQuantity > 0 && p.stockQuantity <= 5
    ).length;
    const outOfStock = this.currentProducts.filter((p) => p.stockQuantity === 0).length;

    document.getElementById('stat-products').textContent = total;
    document.getElementById('stat-instock').textContent = inStock;
    document.getElementById('stat-lowstock').textContent = lowStock;
    document.getElementById('stat-outofstock').textContent = outOfStock;
  },

  // Render products table
  renderProductsTable(products = this.currentProducts) {
    const tbody = document.getElementById('products-table-body');

    if (products.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 40px;">
            No products found. Click "Add New Product" to create one.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = products
      .map(
        (product) => `
      <tr>
        <td>
          <img src="${product.images[0]}" alt="${product.name}" class="product-image-thumb" onerror="this.src='/assets/images/placeholder.jpg'" />
        </td>
        <td>
          <strong>${product.name}</strong><br />
          <small style="color: #6b7280;">${product.category}</small>
        </td>
        <td><code>${product.sku || product.id}</code></td>
        <td>
          ${product.originalPrice ? `<s style="color: #6b7280;">$${product.originalPrice}</s><br />` : ''}
          <strong>$${product.price}</strong>
        </td>
        <td>${product.stockQuantity}</td>
        <td>
          <span class="status-badge ${product.stockQuantity === 0 ? 'out-of-stock' : product.stockQuantity <= 5 ? 'low-stock' : 'in-stock'}">
            ${product.stockQuantity === 0 ? 'Out of Stock' : product.stockQuantity <= 5 ? 'Low Stock' : 'In Stock'}
          </span>
        </td>
        <td>
          <div class="action-buttons">
            <button class="btn-icon btn-edit" onclick="Admin.editProduct('${product.id}')">✏️ Edit</button>
            <button class="btn-icon btn-delete" onclick="Admin.deleteProduct('${product.id}')">🗑️ Delete</button>
          </div>
        </td>
      </tr>
    `
      )
      .join('');
  },

  // Search products
  searchProducts(query) {
    if (!query) {
      this.renderProductsTable();
      return;
    }

    const filtered = this.currentProducts.filter((p) =>
      `${p.name} ${p.description} ${p.sku} ${p.tags?.join(' ')}`
        .toLowerCase()
        .includes(query.toLowerCase())
    );

    this.renderProductsTable(filtered);
  },

  // Filter by category
  filterByCategory(category) {
    if (!category) {
      this.renderProductsTable();
      return;
    }

    const filtered = this.currentProducts.filter((p) => p.category === category);
    this.renderProductsTable(filtered);
  },

  // Show product form for adding new product
  showProductForm(product = null) {
    document.getElementById('products-list-view').style.display = 'none';
    document.getElementById('product-form-view').style.display = 'block';

    if (product) {
      // Edit mode
      this.editingProductId = product.id;
      document.getElementById('form-title').textContent = 'Edit Product';
      this.populateForm(product);
    } else {
      // Add mode
      this.editingProductId = null;
      document.getElementById('form-title').textContent = 'Add New Product';
      document.getElementById('product-form').reset();
      document.getElementById('product-id').value = '';
    }
  },

  // Hide product form
  hideProductForm() {
    document.getElementById('products-list-view').style.display = 'block';
    document.getElementById('product-form-view').style.display = 'none';
    this.editingProductId = null;
  },

  // Populate form with product data for editing
  populateForm(product) {
    document.getElementById('product-id').value = product.id;
    document.getElementById('product-name').value = product.name;
    document.getElementById('product-category').value = product.category;
    document.getElementById('product-description').value = product.description;
    document.getElementById('product-fabric').value = product.fabric;
    document.getElementById('product-pattern').value = product.pattern;
    document.getElementById('product-price').value = product.price;
    document.getElementById('product-original-price').value = product.originalPrice || '';
    document.getElementById('product-stock').value = product.stockQuantity;
    document.getElementById('product-sku').value = product.sku || product.id;
    document.getElementById('product-instock').checked = product.inStock;
    document.getElementById('product-featured').checked = product.featured;
    document.getElementById('product-made-to-order').checked = product.madeToOrder || false;
    document.getElementById('product-sizes').value = product.sizes?.join(', ') || '';
    document.getElementById('product-colors').value = product.colors?.join(', ') || '';
    document.getElementById('product-requires-measurements').checked =
      product.requiresMeasurements || false;
    document.getElementById('product-customizable').checked = product.customizable || false;
    document.getElementById('product-weight').value = product.weight || '';
    document.getElementById('product-delivery-time').value = product.deliveryTime || '';
    document.getElementById('product-tags').value = product.tags?.join(', ') || '';
    document.getElementById('product-images').value = product.images?.join('\n') || '';
  },

  // Save product (create or update)
  saveProduct() {
    const formData = {
      id:
        document.getElementById('product-id').value ||
        `cc-${String(this.currentProducts.length + 1).padStart(3, '0')}`,
      name: document.getElementById('product-name').value,
      category: document.getElementById('product-category').value,
      description: document.getElementById('product-description').value,
      fabric: document.getElementById('product-fabric').value,
      pattern: document.getElementById('product-pattern').value,
      price: parseFloat(document.getElementById('product-price').value),
      originalPrice: parseFloat(document.getElementById('product-original-price').value) || null,
      stockQuantity: parseInt(document.getElementById('product-stock').value),
      sku: document.getElementById('product-sku').value,
      inStock: document.getElementById('product-instock').checked,
      featured: document.getElementById('product-featured').checked,
      madeToOrder: document.getElementById('product-made-to-order').checked,
      requiresMeasurements: document.getElementById('product-requires-measurements').checked,
      customizable: document.getElementById('product-customizable').checked,
      weight: parseInt(document.getElementById('product-weight').value) || null,
      deliveryTime: document.getElementById('product-delivery-time').value || null,
      rating: 0,
      reviews: 0,
      sizes: document
        .getElementById('product-sizes')
        .value.split(',')
        .map((s) => s.trim())
        .filter((s) => s),
      colors: document
        .getElementById('product-colors')
        .value.split(',')
        .map((c) => c.trim())
        .filter((c) => c),
      tags: document
        .getElementById('product-tags')
        .value.split(',')
        .map((t) => t.trim())
        .filter((t) => t),
      images: document
        .getElementById('product-images')
        .value.split('\n')
        .map((i) => i.trim())
        .filter((i) => i),
    };

    if (this.editingProductId) {
      // Update existing product
      const index = this.currentProducts.findIndex((p) => p.id === this.editingProductId);
      if (index !== -1) {
        this.currentProducts[index] = formData;
      }
    } else {
      // Add new product
      this.currentProducts.push(formData);
    }

    // Save to localStorage (in production, save to backend)
    this.saveProductsToStorage();

    // Update UI
    this.renderProductsTable();
    this.updateDashboardStats();
    this.hideProductForm();

    alert(`Product ${this.editingProductId ? 'updated' : 'created'} successfully!`);
  },

  // Edit product
  editProduct(productId) {
    const product = this.currentProducts.find((p) => p.id === productId);
    if (product) {
      this.showProductForm(product);
    }
  },

  // Delete product
  deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) {
      return;
    }

    this.currentProducts = this.currentProducts.filter((p) => p.id !== productId);
    this.saveProductsToStorage();
    this.renderProductsTable();
    this.updateDashboardStats();

    alert('Product deleted successfully!');
  },

  // Save products to localStorage
  saveProductsToStorage() {
    Storage.set('adminProducts', this.currentProducts);

    // Also update the products.json data (for the main site)
    // In production, this would be an API call to backend
    const productsData = {
      products: this.currentProducts,
      lastUpdated: new Date().toISOString(),
    };

    Storage.set('productsData', productsData);
  },
};

// Make Admin available globally for onclick handlers
window.Admin = Admin;

// Initialize admin panel when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  Admin.init();
});

export default Admin;
