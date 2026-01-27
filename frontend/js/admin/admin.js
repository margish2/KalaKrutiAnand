// Admin Panel Module
// Handles admin authentication, product CRUD operations

import { Storage } from '../utils/storage.js';
import { API } from '../utils/api.js';
import { Payment } from '../modules/payment.js';

const Admin = {
  currentProducts: [],
  editingProductId: null,
  currentOrders: [],
  currentOrderId: null,
  currentPayments: [],
  currentPaymentId: null,
  currentAppointments: [],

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

    // Orders section event listeners
    document.getElementById('order-search')?.addEventListener('input', (e) => {
      this.searchOrders(e.target.value);
    });

    document.getElementById('order-status-filter')?.addEventListener('change', (e) => {
      this.filterOrders();
    });

    document.getElementById('order-type-filter')?.addEventListener('change', (e) => {
      this.filterOrders();
    });

    // Order detail modal close
    document.getElementById('close-order-modal')?.addEventListener('click', () => {
      document.getElementById('order-detail-modal').style.display = 'none';
    });

    // Notify modal close
    document.getElementById('close-notify-modal')?.addEventListener('click', () => {
      document.getElementById('notify-customer-modal').style.display = 'none';
    });

    document.getElementById('cancel-notify')?.addEventListener('click', () => {
      document.getElementById('notify-customer-modal').style.display = 'none';
    });

    // Notify customer form
    document.getElementById('notify-customer-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const orderId = document.getElementById('notify-order-id').value;
      const type = document.getElementById('notify-type').value;
      const message = document.getElementById('notify-message').value;
      const sendSMS = document.getElementById('notify-sms').checked;
      this.sendCustomerNotification(orderId, type, message, sendSMS);
    });

    // Notification type change - auto-fill message
    document.getElementById('notify-type')?.addEventListener('change', (e) => {
      this.updateNotificationMessage(e.target.value);
    });

    // Payment section event listeners
    document.getElementById('payment-status-filter')?.addEventListener('change', () => {
      this.filterPayments();
    });

    document.getElementById('payment-method-filter')?.addEventListener('change', () => {
      this.filterPayments();
    });

    document.getElementById('payment-search')?.addEventListener('input', () => {
      this.filterPayments();
    });

    // Appointments section event listeners
    document.getElementById('appointment-status-filter')?.addEventListener('change', () => {
      this.loadAppointments();
    });

    document.getElementById('appointment-date-filter')?.addEventListener('change', () => {
      this.loadAppointments();
    });

    document.getElementById('appointment-search')?.addEventListener('input', () => {
      this.loadAppointments();
    });

    document.getElementById('refresh-appointments')?.addEventListener('click', () => {
      this.loadAppointments();
    });
  },

  // Update notification message based on type
  updateNotificationMessage(type) {
    const messages = {
      'ready-for-pickup':
        'Great news! Your order is ready for pickup at our Anand store. Please visit us during store hours: Mon-Fri 10 AM - 10 PM, Sat-Sun 10 AM - 8 PM.',
      shipped:
        'Your order has been shipped! You will receive it within the estimated delivery time. Track your order using the tracking number provided.',
      'out-for-delivery':
        'Your order is out for delivery and will reach you shortly. Please ensure someone is available to receive the package.',
      delivered:
        'Your order has been successfully delivered. Thank you for shopping with KalaKruti Anand! We hope you love your purchase.',
      delay:
        'We apologize for the delay in shipping your order. We are working to get it to you as soon as possible. Thank you for your patience.',
      custom: '',
    };

    const messageField = document.getElementById('notify-message');
    if (messageField) {
      messageField.value = messages[type] || '';
    }
  },

  // Search orders
  searchOrders(query) {
    const filtered = this.currentOrders.filter(
      (order) =>
        order.id.toLowerCase().includes(query.toLowerCase()) ||
        order.customer.name.toLowerCase().includes(query.toLowerCase())
    );
    this.renderOrdersTable(filtered);
  },

  // Filter orders by status and type
  filterOrders() {
    const statusFilter = document.getElementById('order-status-filter').value;
    const typeFilter = document.getElementById('order-type-filter').value;

    let filtered = this.currentOrders;

    if (statusFilter) {
      filtered = filtered.filter((order) => order.status === statusFilter);
    }

    if (typeFilter) {
      const typeMap = {
        delivery: 'delivery',
        pickup: 'pickup',
        'us-delivery': 'us-delivery',
      };
      filtered = filtered.filter((order) => order.type === typeMap[typeFilter]);
    }

    this.renderOrdersTable(filtered);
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
      analytics: 'Analytics Dashboard',
      products: 'Products Management',
      reports: 'Reports & Analytics',
      orders: 'Orders Management',
      payments: 'Payment Verification',
      appointments: 'Consultations Management',
      settings: 'Settings',
    };
    document.getElementById('page-title').textContent = titles[section] || section;

    // Show/hide add product button
    const addBtn = document.getElementById('add-product-btn');
    addBtn.style.display = section === 'products' ? 'block' : 'none';

    // Load analytics if switching to analytics
    if (section === 'analytics') {
      this.loadAnalytics();
    }

    // Load report data if switching to reports
    if (section === 'reports') {
      this.updateReports();
    }

    // Load orders if switching to orders
    if (section === 'orders') {
      this.loadOrders();
    }

    // Load payments if switching to payments
    if (section === 'payments') {
      this.loadPayments();
    }

    // Load appointments if switching to appointments
    if (section === 'appointments') {
      this.loadAppointments();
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

  // ================================
  // Orders Management
  // ================================

  // Load orders from storage
  loadOrders() {
    // Load orders from localStorage (in production, this would be from API)
    const orders = Storage.get('adminOrders') || [];
    this.currentOrders = orders;

    // If no orders, generate sample data
    if (orders.length === 0) {
      this.currentOrders = this.generateSampleOrders();
      Storage.set('adminOrders', this.currentOrders);
    }

    this.renderOrdersTable();
    this.updateOrdersStats();
  },

  // Generate sample orders for demonstration
  generateSampleOrders() {
    const orders = [];
    const statuses = ['confirmed', 'processing', 'shipped', 'ready-for-pickup', 'delivered'];
    const types = ['delivery', 'pickup', 'us-delivery'];
    const customers = [
      { name: 'Priya Patel', email: 'priya@example.com', phone: '+91 98765 43210' },
      { name: 'Anita Shah', email: 'anita@example.com', phone: '+91 98765 43211' },
      { name: 'Divya Mehta', email: 'divya@example.com', phone: '+91 98765 43212' },
      { name: 'Sarah Johnson', email: 'sarah@example.com', phone: '+1 555 123 4567' },
    ];

    for (let i = 0; i < 10; i++) {
      const type = types[Math.floor(Math.random() * types.length)];
      const customer = customers[Math.floor(Math.random() * customers.length)];
      const orderDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);

      orders.push({
        id: `KKA${Date.now()}${i}`,
        customer: customer,
        type: type,
        items: this.getRandomProducts(Math.floor(Math.random() * 3) + 1),
        amount: Math.floor(Math.random() * 5000) + 1000,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        orderDate: orderDate.toISOString(),
        trackingNumber: `TRK${Date.now()}${i}`,
        shippingAddress: {
          address: '123 Main Street',
          city: type === 'us-delivery' ? 'New York' : 'Anand',
          state: type === 'us-delivery' ? 'NY' : 'Gujarat',
          pincode: type === 'us-delivery' ? '10001' : '388001',
          country: type === 'us-delivery' ? 'USA' : 'India',
        },
        statusHistory: [
          {
            status: 'confirmed',
            timestamp: orderDate.toISOString(),
            note: 'Order confirmed',
          },
        ],
      });
    }

    return orders;
  },

  // Get random products for order
  getRandomProducts(count) {
    const products = [];
    for (let i = 0; i < count; i++) {
      if (this.currentProducts.length > 0) {
        const randomProduct =
          this.currentProducts[Math.floor(Math.random() * this.currentProducts.length)];
        products.push({
          id: randomProduct.id,
          name: randomProduct.name,
          price: randomProduct.price,
          quantity: Math.floor(Math.random() * 2) + 1,
        });
      }
    }
    return products;
  },

  // Render orders table
  renderOrdersTable(filteredOrders = null) {
    const tbody = document.getElementById('orders-table-body');
    if (!tbody) return;

    const orders = filteredOrders || this.currentOrders;

    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="no-data">No orders found</td></tr>';
      return;
    }

    tbody.innerHTML = orders
      .map(
        (order) => `
      <tr>
        <td><strong>${order.id}</strong></td>
        <td>${order.customer.name}</td>
        <td><span class="order-type-badge ${order.type}">${this.formatOrderType(order.type)}</span></td>
        <td>${order.items.length}</td>
        <td>₹${order.amount.toLocaleString()}</td>
        <td><span class="badge badge-${this.getStatusBadgeClass(order.status)}">${this.formatStatus(order.status)}</span></td>
        <td>${new Date(order.orderDate).toLocaleDateString()}</td>
        <td>
          <div class="order-actions">
            <button class="btn-icon btn-view" onclick="Admin.viewOrderDetails('${order.id}')">👁️</button>
            <button class="btn-icon btn-notify" onclick="Admin.showNotifyModal('${order.id}')">📧</button>
            <button class="btn-icon btn-update" onclick="Admin.updateOrderStatus('${order.id}')">📝</button>
          </div>
        </td>
      </tr>
    `
      )
      .join('');
  },

  // Format order type
  formatOrderType(type) {
    const types = {
      delivery: 'Delivery',
      pickup: 'Pickup',
      'us-delivery': 'US Delivery',
    };
    return types[type] || type;
  },

  // Format status
  formatStatus(status) {
    return status
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  },

  // Get status badge class
  getStatusBadgeClass(status) {
    const classes = {
      confirmed: 'in-stock',
      processing: 'low-stock',
      shipped: 'low-stock',
      'out-for-delivery': 'low-stock',
      'ready-for-pickup': 'in-stock',
      delivered: 'in-stock',
      'picked-up': 'in-stock',
    };
    return classes[status] || 'out-of-stock';
  },

  // Update orders stats
  updateOrdersStats() {
    const total = this.currentOrders.length;
    const pending = this.currentOrders.filter(
      (o) => o.status === 'confirmed' || o.status === 'processing'
    ).length;
    const readyPickup = this.currentOrders.filter((o) => o.status === 'ready-for-pickup').length;
    const completed = this.currentOrders.filter(
      (o) => o.status === 'delivered' || o.status === 'picked-up'
    ).length;

    document.getElementById('total-orders').textContent = total;
    document.getElementById('pending-orders').textContent = pending;
    document.getElementById('ready-pickup-orders').textContent = readyPickup;
    document.getElementById('completed-orders').textContent = completed;
  },

  // View order details
  viewOrderDetails(orderId) {
    const order = this.currentOrders.find((o) => o.id === orderId);
    if (!order) return;

    this.currentOrderId = orderId;

    const modal = document.getElementById('order-detail-modal');
    const body = document.getElementById('order-detail-body');

    body.innerHTML = `
      <div class="order-detail-section">
        <h3>Customer Information</h3>
        <div class="order-detail-row">
          <span class="order-detail-label">Name:</span>
          <span class="order-detail-value">${order.customer.name}</span>
        </div>
        <div class="order-detail-row">
          <span class="order-detail-label">Email:</span>
          <span class="order-detail-value">${order.customer.email}</span>
        </div>
        <div class="order-detail-row">
          <span class="order-detail-label">Phone:</span>
          <span class="order-detail-value">${order.customer.phone}</span>
        </div>
      </div>

      <div class="order-detail-section">
        <h3>Order Information</h3>
        <div class="order-detail-row">
          <span class="order-detail-label">Order ID:</span>
          <span class="order-detail-value"><strong>${order.id}</strong></span>
        </div>
        <div class="order-detail-row">
          <span class="order-detail-label">Order Type:</span>
          <span class="order-detail-value"><span class="order-type-badge ${order.type}">${this.formatOrderType(order.type)}</span></span>
        </div>
        <div class="order-detail-row">
          <span class="order-detail-label">Order Date:</span>
          <span class="order-detail-value">${new Date(order.orderDate).toLocaleString()}</span>
        </div>
        <div class="order-detail-row">
          <span class="order-detail-label">Tracking Number:</span>
          <span class="order-detail-value"><code>${order.trackingNumber}</code></span>
        </div>
        <div class="order-detail-row">
          <span class="order-detail-label">Status:</span>
          <span class="order-detail-value"><span class="badge badge-${this.getStatusBadgeClass(order.status)}">${this.formatStatus(order.status)}</span></span>
        </div>
      </div>

      ${
        order.type !== 'pickup'
          ? `
      <div class="order-detail-section">
        <h3>Shipping Address</h3>
        <div class="order-detail-row">
          <span class="order-detail-label">Address:</span>
          <span class="order-detail-value">${order.shippingAddress.address}</span>
        </div>
        <div class="order-detail-row">
          <span class="order-detail-label">City:</span>
          <span class="order-detail-value">${order.shippingAddress.city}</span>
        </div>
        <div class="order-detail-row">
          <span class="order-detail-label">State:</span>
          <span class="order-detail-value">${order.shippingAddress.state}</span>
        </div>
        <div class="order-detail-row">
          <span class="order-detail-label">Pincode:</span>
          <span class="order-detail-value">${order.shippingAddress.pincode}</span>
        </div>
        <div class="order-detail-row">
          <span class="order-detail-label">Country:</span>
          <span class="order-detail-value">${order.shippingAddress.country}</span>
        </div>
      </div>
      `
          : `
      <div class="order-detail-section">
        <h3>Pickup Location</h3>
        <div class="order-detail-row">
          <span class="order-detail-label">Store:</span>
          <span class="order-detail-value">KalaKruti Anand - Anand</span>
        </div>
        <div class="order-detail-row">
          <span class="order-detail-label">Address:</span>
          <span class="order-detail-value">123 Fashion Street, Anand, Gujarat - 388001</span>
        </div>
        <div class="order-detail-row">
          <span class="order-detail-label">Hours:</span>
          <span class="order-detail-value">Mon-Fri: 10 AM - 10 PM, Sat-Sun: 10 AM - 8 PM</span>
        </div>
      </div>
      `
      }

      <div class="order-detail-section">
        <h3>Order Items</h3>
        <ul class="order-items-list">
          ${order.items
            .map(
              (item) => `
            <li>
              <span>${item.name} × ${item.quantity}</span>
              <span>₹${(item.price * item.quantity).toLocaleString()}</span>
            </li>
          `
            )
            .join('')}
        </ul>
        <div class="order-detail-row" style="margin-top: 16px; font-size: 18px;">
          <span class="order-detail-label"><strong>Total Amount:</strong></span>
          <span class="order-detail-value"><strong>₹${order.amount.toLocaleString()}</strong></span>
        </div>
      </div>

      <div class="order-detail-section">
        <h3>Payment</h3>
        <div class="order-detail-row">
          <span class="order-detail-label">Method:</span>
          <span class="order-detail-value">${order.paymentMethod || 'Zelle'}</span>
        </div>
        <div class="order-detail-row">
          <span class="order-detail-label">Status:</span>
          <span class="order-detail-value" id="payment-status-value">${this.formatStatus(
            order.paymentStatus || 'pending'
          )}</span>
        </div>
        <div class="order-detail-row">
          <span class="order-detail-label">Screenshot:</span>
          <span class="order-detail-value">
            ${
              order.paymentScreenshotUrl
                ? `<a href="${order.paymentScreenshotUrl}" target="_blank">View Screenshot</a>`
                : 'Not submitted'
            }
          </span>
        </div>
        <div class="order-detail-row">
          <span class="order-detail-label">Transaction ID:</span>
          <span class="order-detail-value">
            <input id="zelle-transaction-id" class="input" placeholder="Enter Zelle transaction ID" value="${
              order.zelleTransactionId || ''
            }" />
          </span>
        </div>
        <button id="verify-payment-btn" class="btn-primary" style="margin-top: 10px;">Mark Payment Received</button>
        <p style="margin-top: 8px; color: #666; font-size: 14px;">Entering a transaction ID will mark payment verified and trigger a confirmation email to the customer.</p>
      </div>

      <div class="order-detail-section">
        <h3>Order Timeline</h3>
        <div class="order-status-timeline">
          ${order.statusHistory
            .map(
              (history) => `
            <div class="timeline-item completed">
              <div class="timeline-icon">✓</div>
              <div class="timeline-content">
                <div class="timeline-title">${this.formatStatus(history.status)}</div>
                <div class="timeline-description">${history.note}</div>
                <div class="timeline-time">${new Date(history.timestamp).toLocaleString()}</div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;

    modal.style.display = 'flex';

    const verifyBtn = document.getElementById('verify-payment-btn');
    if (verifyBtn) {
      verifyBtn.addEventListener('click', () => this.verifyZellePayment(order.id));
    }
  },

  // Show notify customer modal
  showNotifyModal(orderId) {
    const order = this.currentOrders.find((o) => o.id === orderId);
    if (!order) return;

    document.getElementById('notify-order-id').value = orderId;
    document.getElementById('notify-email').value = order.customer.email;
    document.getElementById('notify-message').value = '';

    const modal = document.getElementById('notify-customer-modal');
    modal.style.display = 'flex';
  },

  // Update order status
  updateOrderStatus(orderId) {
    const order = this.currentOrders.find((o) => o.id === orderId);
    if (!order) return;

    const newStatus = prompt(
      'Enter new status:\n\nOptions:\n- confirmed\n- processing\n- shipped\n- out-for-delivery\n- ready-for-pickup\n- delivered\n- picked-up',
      order.status
    );

    if (newStatus && newStatus !== order.status) {
      order.status = newStatus;
      order.statusHistory.push({
        status: newStatus,
        timestamp: new Date().toISOString(),
        note: `Status updated to ${this.formatStatus(newStatus)}`,
      });

      Storage.set('adminOrders', this.currentOrders);
      this.renderOrdersTable();
      this.updateOrdersStats();
      alert(`Order ${orderId} status updated to: ${this.formatStatus(newStatus)}`);
    }
  },

  // Verify Zelle payment (admin action)
  async verifyZellePayment(orderId) {
    const txnInput = document.getElementById('zelle-transaction-id');
    if (!txnInput) return;

    const txnId = txnInput.value.trim();
    const btn = document.getElementById('verify-payment-btn');

    if (!txnId || txnId.length < 4) {
      alert('Please enter a valid Zelle transaction ID');
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Verifying...';
    }

    try {
      const res = await fetch(`/api/orders/${orderId}/payment/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ zelleTransactionId: txnId }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Payment verification failed');
      }

      const updatedOrder = data.data || {};
      const statusEl = document.getElementById('payment-status-value');
      if (statusEl) {
        statusEl.textContent = this.formatStatus(updatedOrder.paymentStatus || 'payment_verified');
      }

      // Update local cache if present
      const idx = this.currentOrders.findIndex((o) => o.id === orderId);
      if (idx !== -1) {
        this.currentOrders[idx] = { ...this.currentOrders[idx], ...updatedOrder };
        this.renderOrdersTable();
        this.updateOrdersStats();
      }

      alert('Payment verified and customer notified.');
    } catch (error) {
      console.error(error);
      alert(error.message || 'Failed to verify payment');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Mark Payment Received';
      }
    }
  },

  // Send customer notification
  sendCustomerNotification(orderId, type, message, sendSMS) {
    const order = this.currentOrders.find((o) => o.id === orderId);
    if (!order) return;

    // In production, this would call email/SMS service
    console.log('Sending notification:', {
      orderId,
      customer: order.customer.email,
      type,
      message,
      sendSMS,
    });

    alert(`Notification sent to ${order.customer.name} at ${order.customer.email}!`);

    // Close modal
    document.getElementById('notify-customer-modal').style.display = 'none';
  },

  // =====================
  // Payment Management Functions
  // =====================

  // Load all payments
  loadPayments() {
    this.currentPayments = Payment.getPendingPayments();
    console.log('📋 Loaded payments:', this.currentPayments.length);
    this.renderPaymentsTable(this.currentPayments);
    this.updatePaymentsStats();
  },

  /**
   * Render payments table
   * @param {Array} payments - Payments to display
   */
  renderPaymentsTable(payments) {
    const tbody = document.getElementById('payments-table-body');
    if (!tbody) return;

    if (payments.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No payments to display</td></tr>';
      return;
    }

    tbody.innerHTML = payments
      .map(
        (payment) => `
      <tr>
        <td><strong>${payment.id}</strong></td>
        <td>${Payment.formatPaymentMethod(payment.method)}</td>
        <td><code>${payment.transactionId}</code></td>
        <td>${payment.email}</td>
        <td><strong>₹${payment.amount.toFixed(2)}</strong></td>
        <td>${new Date(payment.submittedAt).toLocaleDateString()}</td>
        <td>
          <span class="payment-status payment-status--${payment.status.replace('_', '-')}">
            ${this.formatPaymentStatus(payment.status)}
          </span>
        </td>
        <td>
          ${
            payment.status === 'pending_verification'
              ? `<button class="btn-icon btn-verify" onclick="Admin.showVerifyPayment('${payment.id}')">✅ Verify</button>`
              : payment.status === 'verified'
                ? '<span class="text-success">✅ Approved</span>'
                : '<span class="text-danger">❌ Rejected</span>'
          }
        </td>
      </tr>
    `
      )
      .join('');
  },

  /**
   * Format payment status for display
   * @param {string} status - Payment status
   * @returns {string} Formatted status
   */
  formatPaymentStatus(status) {
    const statuses = {
      pending_verification: '⏳ Pending',
      verified: '✅ Verified',
      rejected: '❌ Rejected',
    };
    return statuses[status] || status;
  },

  // Update payments statistics
  updatePaymentsStats() {
    const pending = this.currentPayments.filter((p) => p.status === 'pending_verification').length;
    const verified = this.currentPayments.filter((p) => p.status === 'verified').length;
    const rejected = this.currentPayments.filter((p) => p.status === 'rejected').length;
    const totalAmount = this.currentPayments.reduce((sum, p) => sum + p.amount, 0);

    document.getElementById('pending-payments').textContent = pending;
    document.getElementById('verified-payments').textContent = verified;
    document.getElementById('rejected-payments').textContent = rejected;
    document.getElementById('total-payment-amount').textContent = `₹${totalAmount.toFixed(2)}`;
  },

  /**
   * Show payment verification modal
   * @param {string} paymentId - Payment ID
   */
  showVerifyPayment(paymentId) {
    const payment = this.currentPayments.find((p) => p.id === paymentId);
    if (!payment) return;

    this.currentPaymentId = paymentId;

    const detailsHtml = `
      <div class="payment-verify-info">
        <div class="info-row">
          <strong>Payment ID:</strong>
          <span>${payment.id}</span>
        </div>
        <div class="info-row">
          <strong>Method:</strong>
          <span>${Payment.formatPaymentMethod(payment.method)}</span>
        </div>
        <div class="info-row">
          <strong>Transaction ID:</strong>
          <span><code>${payment.transactionId}</code></span>
        </div>
        <div class="info-row">
          <strong>Customer Email:</strong>
          <span>${payment.email}</span>
        </div>
        <div class="info-row">
          <strong>Amount:</strong>
          <span class="amount-highlight">₹${payment.amount.toFixed(2)}</span>
        </div>
        <div class="info-row">
          <strong>Submitted:</strong>
          <span>${new Date(payment.submittedAt).toLocaleString()}</span>
        </div>
      </div>
    `;

    document.getElementById('payment-verify-details').innerHTML = detailsHtml;
    document.getElementById('payment-verify-modal').style.display = 'flex';

    // Setup modal event listeners
    document.getElementById('approve-payment-btn').onclick = () => this.verifyPayment(true);
    document.getElementById('reject-payment-btn').onclick = () => this.verifyPayment(false);
    document.getElementById('cancel-verify-btn').onclick = () => this.closeVerifyModal();

    const closeBtn = document.querySelector('#payment-verify-modal .modal-close');
    if (closeBtn) {
      closeBtn.onclick = () => this.closeVerifyModal();
    }
  },

  /**
   * Verify payment (approve or reject)
   * @param {boolean} approved - Whether to approve or reject
   */
  verifyPayment(approved) {
    const adminNote = document.getElementById('payment-admin-note').value;

    try {
      Payment.verifyZellePayment(this.currentPaymentId, approved, adminNote);

      alert(
        `Payment ${approved ? 'approved' : 'rejected'} successfully!${approved ? ' Customer will be notified.' : ''}`
      );

      this.closeVerifyModal();
      this.loadPayments();
    } catch (error) {
      console.error('❌ Payment verification error:', error);
      alert('Failed to verify payment: ' + error.message);
    }
  },

  // Close verification modal
  closeVerifyModal() {
    document.getElementById('payment-verify-modal').style.display = 'none';
    document.getElementById('payment-admin-note').value = '';
    this.currentPaymentId = null;
  },

  // Filter payments
  filterPayments() {
    const statusFilter = document.getElementById('payment-status-filter')?.value;
    const methodFilter = document.getElementById('payment-method-filter')?.value;
    const searchQuery = document.getElementById('payment-search')?.value.toLowerCase();

    let filtered = this.currentPayments;

    if (statusFilter) {
      filtered = filtered.filter((p) => p.status === statusFilter);
    }

    if (methodFilter) {
      filtered = filtered.filter((p) => p.method === methodFilter);
    }

    if (searchQuery) {
      filtered = filtered.filter(
        (p) =>
          p.id.toLowerCase().includes(searchQuery) ||
          p.transactionId.toLowerCase().includes(searchQuery) ||
          p.email.toLowerCase().includes(searchQuery)
      );
    }

    this.renderPaymentsTable(filtered);
  },

  // ==========================================
  // ANALYTICS METHODS
  // ==========================================

  /**
   * Load analytics data
   */
  async loadAnalytics() {
    try {
      // Set default date range (last 30 days)
      const toDate = new Date();
      const fromDate = new Date();
      fromDate.setDate(fromDate.getDate() - 30);

      // Set date inputs
      document.getElementById('analytics-date-from').value = fromDate.toISOString().split('T')[0];
      document.getElementById('analytics-date-to').value = toDate.toISOString().split('T')[0];

      // Setup event listeners for analytics
      this.setupAnalyticsListeners();

      // Load analytics data
      await this.updateAnalyticsData();
    } catch (error) {
      console.error('Failed to load analytics:', error);
    }
  },

  /**
   * Setup analytics event listeners
   */
  setupAnalyticsListeners() {
    const applyBtn = document.getElementById('apply-analytics-filter');
    const refreshBtn = document.getElementById('refresh-analytics');

    if (applyBtn) {
      applyBtn.addEventListener('click', () => this.updateAnalyticsData());
    }

    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => this.updateAnalyticsData());
    }
  },

  /**
   * Update analytics data from API
   */
  async updateAnalyticsData() {
    try {
      const fromDate = document.getElementById('analytics-date-from').value;
      const toDate = document.getElementById('analytics-date-to').value;

      // Get dashboard metrics
      const dashboardData = await API.getAnalyticsDashboard(fromDate, toDate);

      // Get product analytics
      const productData = await API.getProductAnalytics(10);

      // Update UI
      this.updateAnalyticsMetrics(dashboardData);
      this.updateConversionFunnel(dashboardData);
      this.updateTopProducts(productData);
      this.updateTrafficSources(dashboardData);
    } catch (error) {
      console.error('Failed to update analytics:', error);
      // Show error message
      document.getElementById('analytics-total-views').textContent = 'Error';
    }
  },

  /**
   * Update analytics metrics cards
   */
  updateAnalyticsMetrics(data) {
    // Total views
    document.getElementById('analytics-total-views').textContent = data.totalEvents || 0;

    // Unique users
    document.getElementById('analytics-unique-users').textContent = data.uniqueUsers || 0;

    // Cart additions
    const cartAdds = data.eventsByType?.addToCart || 0;
    document.getElementById('analytics-cart-adds').textContent = cartAdds;

    // Conversions
    const conversions = data.eventsByType?.purchase || 0;
    document.getElementById('analytics-conversions').textContent = conversions;

    // Conversion rate
    const conversionRate =
      data.totalEvents > 0 ? ((conversions / data.totalEvents) * 100).toFixed(2) : '0.00';
    document.getElementById('analytics-conversion-rate').textContent = `${conversionRate}% rate`;
  },

  /**
   * Update conversion funnel visualization
   */
  updateConversionFunnel(data) {
    const views = data.eventsByType?.productView || 0;
    const cartAdds = data.eventsByType?.addToCart || 0;
    const checkouts = data.eventsByType?.beginCheckout || 0;
    const purchases = data.eventsByType?.purchase || 0;

    // Update values
    document.querySelector('#funnel-views .funnel-value').textContent = views;
    document.querySelector('#funnel-cart .funnel-value').textContent = cartAdds;
    document.querySelector('#funnel-checkout .funnel-value').textContent = checkouts;
    document.querySelector('#funnel-purchase .funnel-value').textContent = purchases;

    // Update bar widths (percentage of views)
    const viewsEl = document.getElementById('funnel-views');
    const cartEl = document.getElementById('funnel-cart');
    const checkoutEl = document.getElementById('funnel-checkout');
    const purchaseEl = document.getElementById('funnel-purchase');

    if (views > 0) {
      viewsEl.style.width = '100%';
      cartEl.style.width = `${(cartAdds / views) * 100}%`;
      checkoutEl.style.width = `${(checkouts / views) * 100}%`;
      purchaseEl.style.width = `${(purchases / views) * 100}%`;
    }
  },

  /**
   * Update top products table
   */
  updateTopProducts(products) {
    const tbody = document.getElementById('analytics-top-products');

    if (!products || products.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="no-data">No product data available</td></tr>';
      return;
    }

    tbody.innerHTML = products
      .map((product) => {
        const conversionRate =
          product.views > 0 ? ((product.cartAdds / product.views) * 100).toFixed(2) : '0.00';

        return `
        <tr>
          <td>${product.productId || 'Unknown'}</td>
          <td>${product.views || 0}</td>
          <td>${product.cartAdds || 0}</td>
          <td>${conversionRate}%</td>
        </tr>
      `;
      })
      .join('');
  },

  /**
   * Update traffic sources
   */
  updateTrafficSources(data) {
    // For now, display session count as direct traffic
    // In production, this would come from UTM parameters or referrers
    const sessions = data.totalSessions || 0;

    document.getElementById('traffic-direct').textContent = sessions;
    document.getElementById('traffic-referral').textContent = '0';
    document.getElementById('traffic-social').textContent = '0';
    document.getElementById('traffic-search').textContent = '0';
  },

  // ========== Appointments Management ==========

  // Load appointments with optional filters
  async loadAppointments() {
    try {
      const statusFilter = document.getElementById('appointment-status-filter').value;
      const dateFilter = document.getElementById('appointment-date-filter').value;
      const searchQuery = document.getElementById('appointment-search').value.trim();

      const filters = {};

      if (statusFilter !== 'all') {
        filters.status = statusFilter;
      }

      // Apply date filtering
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (dateFilter === 'today') {
        filters.date = today.toISOString().split('T')[0];
      } else if (dateFilter === 'upcoming') {
        filters.startDate = today.toISOString().split('T')[0];
      } else if (dateFilter === 'past') {
        filters.endDate = today.toISOString().split('T')[0];
      }

      const appointments = await API.getAppointments(filters);
      this.currentAppointments = appointments;

      // Apply search filter on client side
      if (searchQuery) {
        this.currentAppointments = this.currentAppointments.filter(
          (apt) =>
            apt.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            apt.customerEmail.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      this.renderAppointmentsTable();
      this.updateAppointmentStats();
    } catch (error) {
      console.error('Failed to load appointments:', error);
      alert('Failed to load appointments. Please try again.');
    }
  },

  // Render appointments table
  renderAppointmentsTable() {
    const tbody = document.getElementById('appointments-table');

    if (!this.currentAppointments || this.currentAppointments.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 2rem;">
            No appointments found
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = this.currentAppointments
      .map((appointment) => {
        const dateTime = new Date(appointment.date + 'T' + appointment.time);
        const statusClass =
          {
            scheduled: 'badge-info',
            completed: 'badge-success',
            cancelled: 'badge-danger',
            'no-show': 'badge-warning',
          }[appointment.status] || 'badge-secondary';

        const isToday = this.isToday(dateTime);
        const isPast = dateTime < new Date();

        return `
          <tr>
            <td>
              ${dateTime.toLocaleDateString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
              <br>
              <small style="color: #666;">${dateTime.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
              })}</small>
            </td>
            <td>${appointment.customerName}</td>
            <td>
              ${appointment.customerEmail}
              <br>
              <small style="color: #666;">${appointment.customerPhone || 'N/A'}</small>
            </td>
            <td>30 minutes</td>
            <td>
              <span class="badge ${statusClass}">
                ${appointment.status}
              </span>
            </td>
            <td>
              <button 
                class="btn-sm" 
                onclick="Admin.viewAppointmentDetails('${appointment.id}')"
                title="View Details"
              >
                👁️ View
              </button>
              ${
                isToday && appointment.status === 'scheduled'
                  ? `
                <button 
                  class="btn-sm btn-primary" 
                  onclick="Admin.joinVideoCall('${appointment.id}', '${appointment.roomId}', '${appointment.customerName}')"
                  title="Join Video Call"
                >
                  📹 Join
                </button>
              `
                  : ''
              }
              ${
                appointment.status === 'scheduled' && !isPast
                  ? `
                <button 
                  class="btn-sm btn-success" 
                  onclick="Admin.updateAppointmentStatus('${appointment.id}', 'completed')"
                  title="Mark as Completed"
                >
                  ✓
                </button>
                <button 
                  class="btn-sm btn-danger" 
                  onclick="Admin.cancelAppointment('${appointment.id}')"
                  title="Cancel Appointment"
                >
                  ✗
                </button>
              `
                  : ''
              }
            </td>
          </tr>
        `;
      })
      .join('');
  },

  // Update appointment statistics
  updateAppointmentStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayEnd = new Date(today);
    todayEnd.setHours(23, 59, 59, 999);

    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999);

    const stats = {
      today: 0,
      upcoming: 0,
      completed: 0,
      month: 0,
    };

    this.currentAppointments.forEach((apt) => {
      const aptDate = new Date(apt.date + 'T' + apt.time);

      // Today's appointments
      if (aptDate >= today && aptDate <= todayEnd) {
        stats.today++;
      }

      // Upcoming appointments (scheduled and future)
      if (apt.status === 'scheduled' && aptDate >= today) {
        stats.upcoming++;
      }

      // Completed appointments
      if (apt.status === 'completed') {
        stats.completed++;
      }

      // This month's appointments
      if (aptDate >= monthStart && aptDate <= monthEnd) {
        stats.month++;
      }
    });

    document.getElementById('appointments-today').textContent = stats.today;
    document.getElementById('appointments-upcoming').textContent = stats.upcoming;
    document.getElementById('appointments-completed').textContent = stats.completed;
    document.getElementById('appointments-month').textContent = stats.month;
  },

  // Check if date is today
  isToday(date) {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  },

  // View appointment details
  async viewAppointmentDetails(appointmentId) {
    try {
      const appointment = await API.getAppointment(appointmentId);
      const dateTime = new Date(appointment.date + 'T' + appointment.time);

      alert(`
Appointment Details
─────────────────────
ID: ${appointment.id}
Customer: ${appointment.customerName}
Email: ${appointment.customerEmail}
Phone: ${appointment.customerPhone || 'N/A'}
Date & Time: ${dateTime.toLocaleString()}
Duration: 30 minutes
Status: ${appointment.status}
Staff: ${appointment.staffId}
Room ID: ${appointment.roomId}

Notes:
${appointment.notes || 'No notes provided'}
      `);
    } catch (error) {
      console.error('Failed to load appointment details:', error);
      alert('Failed to load appointment details. Please try again.');
    }
  },

  // Join video consultation call
  joinVideoCall(appointmentId, roomId, customerName) {
    const url = `video-consultation.html?room=${roomId}&appointment=${appointmentId}&name=Staff&role=staff`;
    window.open(url, '_blank', 'width=1280,height=720');
  },

  // Cancel appointment
  async cancelAppointment(appointmentId) {
    if (!confirm('Are you sure you want to cancel this appointment?')) {
      return;
    }

    try {
      await API.cancelAppointment(appointmentId);
      alert('Appointment cancelled successfully!');
      this.loadAppointments();
    } catch (error) {
      console.error('Failed to cancel appointment:', error);
      alert('Failed to cancel appointment. Please try again.');
    }
  },

  // Update appointment status
  async updateAppointmentStatus(appointmentId, status) {
    try {
      await API.updateAppointment(appointmentId, { status });
      alert(`Appointment marked as ${status}!`);
      this.loadAppointments();
    } catch (error) {
      console.error('Failed to update appointment:', error);
      alert('Failed to update appointment status. Please try again.');
    }
  },
};

// Make Admin available globally for onclick handlers
window.Admin = Admin;

// Initialize admin panel when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  Admin.init();
});

export default Admin;
