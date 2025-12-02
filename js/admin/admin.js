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

    // Report tab switching
    document.querySelectorAll('.report-tab').forEach((tab) => {
      tab.addEventListener('click', (e) => {
        this.switchReportTab(e.target.dataset.report);
      });
    });

    // Date filter
    document.getElementById('apply-date-filter')?.addEventListener('click', () => {
      this.updateReports();
    });

    // Export report
    document.getElementById('export-report')?.addEventListener('click', () => {
      this.exportReportCSV();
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
      reports: 'Reports & Analytics',
      orders: 'Orders Management',
      settings: 'Settings',
    };
    document.getElementById('page-title').textContent = titles[section] || section;

    // Show/hide add product button
    const addBtn = document.getElementById('add-product-btn');
    addBtn.style.display = section === 'products' ? 'block' : 'none';

    // Load report data if switching to reports
    if (section === 'reports') {
      this.updateReports();
    }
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

  // Switch between report tabs
  switchReportTab(reportType) {
    // Update tab buttons
    document.querySelectorAll('.report-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.report === reportType);
    });

    // Update report content
    document.querySelectorAll('.report-content').forEach((content) => {
      content.classList.toggle('active', content.id === `report-${reportType}`);
    });

    // Update reports for the selected tab
    this.updateReports();
  },

  // Update all reports with current data
  updateReports() {
    this.updateSalesReport();
    this.updateInventoryReport();
    this.updatePerformanceReport();
  },

  // Generate sales report
  updateSalesReport() {
    // Mock sales data (in production, this would come from order history)
    const mockOrders = this.generateMockSalesData();

    // Calculate metrics
    const totalRevenue = mockOrders.reduce((sum, order) => sum + order.total, 0);
    const ordersCount = mockOrders.length;
    const itemsSold = mockOrders.reduce((sum, order) => sum + order.quantity, 0);
    const avgOrder = ordersCount > 0 ? totalRevenue / ordersCount : 0;

    // Update summary cards
    document.getElementById('revenue-total').textContent = `₹${totalRevenue.toLocaleString()}`;
    document.getElementById('orders-count').textContent = ordersCount;
    document.getElementById('items-sold').textContent = itemsSold;
    document.getElementById('avg-order').textContent = `₹${Math.round(avgOrder).toLocaleString()}`;

    // Update change indicators (mock data)
    document.getElementById('revenue-change').textContent = '+12.5%';
    document.getElementById('orders-change').textContent = '+8.3%';
    document.getElementById('items-change').textContent = '+15.2%';
    document.getElementById('avg-change').textContent = '+3.7%';

    // Top selling products
    const productSales = this.calculateProductSales(mockOrders);
    this.renderTopProductsTable(productSales);

    // Sales by category
    const categorySales = this.calculateCategorySales(mockOrders);
    this.renderCategoryChart(categorySales);
  },

  // Generate mock sales data
  generateMockSalesData() {
    const orders = [];
    const products = this.currentProducts;

    if (products.length === 0) return orders;

    // Generate 20-50 mock orders
    const orderCount = Math.floor(Math.random() * 31) + 20;

    for (let i = 0; i < orderCount; i++) {
      const product = products[Math.floor(Math.random() * products.length)];
      const quantity = Math.floor(Math.random() * 3) + 1;

      orders.push({
        productId: product.id,
        productName: product.name,
        category: product.category,
        price: product.price,
        quantity: quantity,
        total: product.price * quantity,
        date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      });
    }

    return orders;
  },

  // Calculate product sales
  calculateProductSales(orders) {
    const salesMap = {};

    orders.forEach((order) => {
      if (!salesMap[order.productId]) {
        salesMap[order.productId] = {
          name: order.productName,
          category: order.category,
          unitsSold: 0,
          revenue: 0,
        };
      }
      salesMap[order.productId].unitsSold += order.quantity;
      salesMap[order.productId].revenue += order.total;
    });

    return Object.values(salesMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);
  },

  // Calculate category sales
  calculateCategorySales(orders) {
    const categoryMap = {};

    orders.forEach((order) => {
      const cat = order.category || 'Uncategorized';
      if (!categoryMap[cat]) {
        categoryMap[cat] = 0;
      }
      categoryMap[cat] += order.total;
    });

    return Object.entries(categoryMap).map(([name, value]) => ({ name, value }));
  },

  // Render top products table
  renderTopProductsTable(products) {
    const tbody = document.getElementById('top-products-table');

    if (products.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="no-data">No sales data available</td></tr>';
      return;
    }

    tbody.innerHTML = products
      .map(
        (p) => `
      <tr>
        <td>${p.name}</td>
        <td>${p.category}</td>
        <td>${p.unitsSold}</td>
        <td>₹${p.revenue.toLocaleString()}</td>
      </tr>
    `
      )
      .join('');
  },

  // Render category chart
  renderCategoryChart(categories) {
    const container = document.getElementById('category-chart');

    if (categories.length === 0) {
      container.innerHTML = '<p class="no-data">No category data available</p>';
      return;
    }

    const maxValue = Math.max(...categories.map((c) => c.value));

    container.innerHTML = categories
      .map((cat) => {
        const percentage = (cat.value / maxValue) * 100;
        return `
        <div class="bar-chart-item">
          <div class="bar-label">${cat.name}</div>
          <div class="bar-wrapper">
            <div class="bar-fill" style="width: ${percentage}%">${percentage.toFixed(0)}%</div>
          </div>
          <div class="bar-value">₹${cat.value.toLocaleString()}</div>
        </div>
      `;
      })
      .join('');
  },

  // Update inventory report
  updateInventoryReport() {
    const total = this.currentProducts.length;
    const inStock = this.currentProducts.filter((p) => p.stock > 10).length;
    const lowStock = this.currentProducts.filter((p) => p.stock > 0 && p.stock <= 10).length;
    const outOfStock = this.currentProducts.filter((p) => p.stock === 0).length;

    // Update summary cards
    document.getElementById('inv-total').textContent = total;
    document.getElementById('inv-instock').textContent = inStock;
    document.getElementById('inv-lowstock').textContent = lowStock;
    document.getElementById('inv-outofstock').textContent = outOfStock;

    // Update percentages
    if (total > 0) {
      document.getElementById('inv-instock-pct').textContent =
        `${((inStock / total) * 100).toFixed(1)}%`;
      document.getElementById('inv-lowstock-pct').textContent =
        `${((lowStock / total) * 100).toFixed(1)}%`;
      document.getElementById('inv-outofstock-pct').textContent =
        `${((outOfStock / total) * 100).toFixed(1)}%`;
    }

    // Low stock table
    const lowStockProducts = this.currentProducts
      .filter((p) => p.stock <= 10)
      .sort((a, b) => a.stock - b.stock);

    this.renderLowStockTable(lowStockProducts);

    // Inventory value by category
    const categoryValue = this.calculateInventoryValue();
    this.renderInventoryValueChart(categoryValue);
  },

  // Render low stock table
  renderLowStockTable(products) {
    const tbody = document.getElementById('low-stock-table');

    if (products.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="no-data">No low stock items</td></tr>';
      return;
    }

    tbody.innerHTML = products
      .map((p) => {
        const status = p.stock === 0 ? 'Out of Stock' : p.stock <= 5 ? 'Critical' : 'Low Stock';
        const statusClass =
          p.stock === 0 ? 'out-of-stock' : p.stock <= 5 ? 'critical' : 'low-stock';

        return `
      <tr>
        <td>${p.name}</td>
        <td>${p.sku || 'N/A'}</td>
        <td>${p.stock}</td>
        <td><span class="badge badge-${statusClass}">${status}</span></td>
      </tr>
    `;
      })
      .join('');
  },

  // Calculate inventory value by category
  calculateInventoryValue() {
    const categoryMap = {};

    this.currentProducts.forEach((product) => {
      const cat = product.category || 'Uncategorized';
      const value = product.price * product.stock;

      if (!categoryMap[cat]) {
        categoryMap[cat] = 0;
      }
      categoryMap[cat] += value;
    });

    return Object.entries(categoryMap).map(([name, value]) => ({ name, value }));
  },

  // Render inventory value chart
  renderInventoryValueChart(categories) {
    const container = document.getElementById('inventory-value-chart');

    if (categories.length === 0) {
      container.innerHTML = '<p class="no-data">No inventory data available</p>';
      return;
    }

    const maxValue = Math.max(...categories.map((c) => c.value));

    container.innerHTML = categories
      .map((cat) => {
        const percentage = maxValue > 0 ? (cat.value / maxValue) * 100 : 0;
        return `
        <div class="bar-chart-item">
          <div class="bar-label">${cat.name}</div>
          <div class="bar-wrapper">
            <div class="bar-fill" style="width: ${percentage}%">${percentage.toFixed(0)}%</div>
          </div>
          <div class="bar-value">₹${cat.value.toLocaleString()}</div>
        </div>
      `;
      })
      .join('');
  },

  // Update performance report
  updatePerformanceReport() {
    // Mock performance data
    const mockViews = Math.floor(Math.random() * 5000) + 1000;
    const mockSearches = Math.floor(Math.random() * 500) + 100;
    const mockConversion = (Math.random() * 5 + 1).toFixed(2);
    const mockRating = (Math.random() * 2 + 3).toFixed(1);

    document.getElementById('perf-views').textContent = mockViews.toLocaleString();
    document.getElementById('perf-searches').textContent = mockSearches;
    document.getElementById('conversion-rate').textContent = `${mockConversion}%`;
    document.getElementById('avg-rating').textContent = mockRating;

    document.getElementById('views-change').textContent = '+18.5%';
    document.getElementById('conversion-change').textContent = '+2.3%';

    // Most viewed products (use products sorted by stock as proxy)
    const topViewed = this.currentProducts
      .slice()
      .sort((a, b) => (b.stock || 0) - (a.stock || 0))
      .slice(0, 10)
      .map((p) => ({
        name: p.name,
        category: p.category,
        views: Math.floor(Math.random() * 500) + 50,
        engagement: `${(Math.random() * 30 + 10).toFixed(1)}%`,
      }));

    this.renderTopViewedTable(topViewed);

    // Popular search terms
    this.renderSearchTerms();
  },

  // Render top viewed table
  renderTopViewedTable(products) {
    const tbody = document.getElementById('top-viewed-table');

    if (products.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="no-data">No view data available</td></tr>';
      return;
    }

    tbody.innerHTML = products
      .map(
        (p) => `
      <tr>
        <td>${p.name}</td>
        <td>${p.category}</td>
        <td>${p.views}</td>
        <td>${p.engagement}</td>
      </tr>
    `
      )
      .join('');
  },

  // Render search terms cloud
  renderSearchTerms() {
    const container = document.getElementById('search-terms');

    const terms = [
      { text: 'Chaniya Choli', size: 'large' },
      { text: 'Lehenga', size: 'large' },
      { text: 'Saree', size: 'medium' },
      { text: 'Embroidered', size: 'medium' },
      { text: 'Red', size: 'small' },
      { text: 'Blue', size: 'small' },
      { text: 'Wedding', size: 'medium' },
      { text: 'Traditional', size: 'small' },
    ];

    container.innerHTML = terms
      .map((term) => `<span class="tag-item size-${term.size}">${term.text}</span>`)
      .join('');
  },

  // Export report as CSV
  exportReportCSV() {
    const activeTab = document.querySelector('.report-tab.active').dataset.report;

    let csvContent = '';
    let filename = '';

    if (activeTab === 'sales') {
      const mockOrders = this.generateMockSalesData();
      const productSales = this.calculateProductSales(mockOrders);

      csvContent = 'Product,Category,Units Sold,Revenue\n';
      csvContent += productSales
        .map((p) => `"${p.name}","${p.category}",${p.unitsSold},${p.revenue}`)
        .join('\n');
      filename = 'sales-report.csv';
    } else if (activeTab === 'inventory') {
      csvContent = 'Product,SKU,Price,Stock,Status\n';
      csvContent += this.currentProducts
        .map((p) => {
          const status = p.stock === 0 ? 'Out of Stock' : p.stock <= 10 ? 'Low Stock' : 'In Stock';
          return `"${p.name}","${p.sku || 'N/A'}",${p.price},${p.stock},"${status}"`;
        })
        .join('\n');
      filename = 'inventory-report.csv';
    } else if (activeTab === 'performance') {
      csvContent = 'Metric,Value\n';
      csvContent += `Views,${document.getElementById('perf-views').textContent}\n`;
      csvContent += `Searches,${document.getElementById('perf-searches').textContent}\n`;
      csvContent += `Conversion Rate,${document.getElementById('conversion-rate').textContent}\n`;
      csvContent += `Avg Rating,${document.getElementById('avg-rating').textContent}\n`;
      filename = 'performance-report.csv';
    }

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  },
};

// Make Admin available globally for onclick handlers
window.Admin = Admin;

// Initialize admin panel when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  Admin.init();
});

export default Admin;
