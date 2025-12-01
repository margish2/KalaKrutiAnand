/**
 * Products Module
 * Handles product catalog, filtering, search, and display
 */

import { API } from '../utils/api.js';
import { Formatter } from '../utils/formatter.js';

export const Products = {
  allProducts: [],
  filteredProducts: [],
  currentCategory: 'all',
  currentSort: 'featured',
  currentView: 'grid',
  searchQuery: '',
  filters: {
    fabric: '',
    pattern: '',
    priceRange: '',
    inStock: false,
    tags: [],
  },
  pagination: {
    currentPage: 1,
    perPage: 12,
    totalPages: 1,
  },

  /**
   * Initialize products module
   */
  async init() {
    console.log('🛍️ Products module initializing...');

    try {
      await this.loadProducts();
      this.setupEventListeners();
      this.applyFiltersFromURL();
      this.renderProducts();
      this.renderFeaturedProducts();
      console.log('✅ Products initialized');
    } catch (error) {
      console.error('❌ Products initialization failed:', error);
    }
  },

  // Load products from data source

  async loadProducts() {
    try {
      const data = await API.getProducts();
      this.allProducts = data.products || [];
      this.filteredProducts = [...this.allProducts];
      console.log(`📦 Loaded ${this.allProducts.length} products`);
    } catch (error) {
      console.error('Failed to load products:', error);
      throw error;
    }
  },

  // Set up all event listeners
  setupEventListeners() {
    // Filter listeners
    this.setupFilterListeners();

    // Search listener
    const searchInput = document.getElementById('product-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value;
        this.filterProducts();
      });
    }

    // Sort listener
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.currentSort = e.target.value;
        this.sortProducts();
        this.renderProducts();
      });
    }

    // View toggle listeners
    const gridViewBtn = document.getElementById('grid-view-btn');
    const listViewBtn = document.getElementById('list-view-btn');
    if (gridViewBtn) {
      gridViewBtn.addEventListener('click', () => {
        this.currentView = 'grid';
        this.renderProducts();
        gridViewBtn.classList.add('active');
        listViewBtn?.classList.remove('active');
      });
    }
    if (listViewBtn) {
      listViewBtn.addEventListener('click', () => {
        this.currentView = 'list';
        this.renderProducts();
        listViewBtn.classList.add('active');
        gridViewBtn?.classList.remove('active');
      });
    }

    // Category navigation
    document.querySelectorAll('[data-category]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        this.currentCategory = e.target.getAttribute('data-category');
        this.updateURL();
        this.filterProducts();

        // Update active state
        document.querySelectorAll('[data-category]').forEach((b) => b.classList.remove('active'));
        e.target.classList.add('active');
      });
    });
  },

  // Set up filter event listeners
  setupFilterListeners() {
    const fabricFilter = document.getElementById('fabric-filter');
    const patternFilter = document.getElementById('pattern-filter');
    const priceFilter = document.getElementById('price-filter');

    if (fabricFilter) {
      fabricFilter.addEventListener('change', (e) => {
        this.filters.fabric = e.target.value;
        this.filterProducts();
      });
    }

    if (patternFilter) {
      patternFilter.addEventListener('change', (e) => {
        this.filters.pattern = e.target.value;
        this.filterProducts();
      });
    }

    if (priceFilter) {
      priceFilter.addEventListener('change', (e) => {
        this.filters.priceRange = e.target.value;
        this.filterProducts();
      });
    }
  },

  // Filter products based on current filter state
  filterProducts() {
    this.filteredProducts = this.allProducts.filter((product) => {
      // Filter by category
      if (this.currentCategory !== 'all' && product.category !== this.currentCategory) {
        return false;
      }

      // Filter by search query
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        const searchableText =
          `${product.name} ${product.description} ${product.fabric} ${product.pattern} ${product.tags?.join(' ')}`.toLowerCase();
        if (!searchableText.includes(query)) {
          return false;
        }
      }

      // Filter by fabric
      if (this.filters.fabric && product.fabric !== this.filters.fabric) {
        return false;
      }

      // Filter by pattern
      if (this.filters.pattern && product.pattern !== this.filters.pattern) {
        return false;
      }

      // Filter by stock
      if (this.filters.inStock && !product.inStock) {
        return false;
      }

      // Filter by price range
      if (this.filters.priceRange) {
        const [min, max] = this.filters.priceRange.split('-').map(Number);
        if (max) {
          if (product.price < min || product.price > max) return false;
        } else {
          // 500+ case
          if (product.price < min) return false;
        }
      }

      // Filter by tags
      if (this.filters.tags.length > 0) {
        const hasMatchingTag = this.filters.tags.some((tag) => product.tags?.includes(tag));
        if (!hasMatchingTag) return false;
      }

      return true;
    });

    // Sort products
    this.sortProducts();

    // Update pagination
    this.pagination.totalPages = Math.ceil(this.filteredProducts.length / this.pagination.perPage);
    this.pagination.currentPage = 1;

    console.log(`🔍 Filtered to ${this.filteredProducts.length} products`);
    this.renderProducts();
    this.updateResultsCount();
  },

  // Sort products based on current sort option
  sortProducts() {
    switch (this.currentSort) {
      case 'price-low':
        this.filteredProducts.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        this.filteredProducts.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        this.filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        this.filteredProducts.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'rating':
        this.filteredProducts.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'newest':
        this.filteredProducts.sort((a, b) => b.id.localeCompare(a.id));
        break;
      case 'featured':
      default:
        this.filteredProducts.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return 0;
        });
    }
  },

  // Update results count display
  updateResultsCount() {
    const countElement = document.getElementById('results-count');
    if (countElement) {
      countElement.textContent = `Showing ${this.filteredProducts.length} product${this.filteredProducts.length !== 1 ? 's' : ''}`;
    }
  },

  // Apply filters from URL parameters
  applyFiltersFromURL() {
    const params = new URLSearchParams(window.location.search);
    this.currentCategory = params.get('category') || 'all';
    this.searchQuery = params.get('search') || '';
    this.currentSort = params.get('sort') || 'featured';

    const searchInput = document.getElementById('product-search');
    if (searchInput && this.searchQuery) {
      searchInput.value = this.searchQuery;
    }
  },

  // Update URL with current filters
  updateURL() {
    const params = new URLSearchParams();
    if (this.currentCategory !== 'all') params.set('category', this.currentCategory);
    if (this.searchQuery) params.set('search', this.searchQuery);
    if (this.currentSort !== 'featured') params.set('sort', this.currentSort);

    const newURL = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}`;
    window.history.pushState({}, '', newURL);
  },

  // Render products to catalog grid
  renderProducts() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    // Calculate pagination
    const startIndex = (this.pagination.currentPage - 1) * this.pagination.perPage;
    const endIndex = startIndex + this.pagination.perPage;
    const productsToShow = this.filteredProducts.slice(startIndex, endIndex);

    if (productsToShow.length === 0) {
      grid.innerHTML = `
        <div class="no-products">
          <p>No products found matching your criteria.</p>
          <button class="btn btn-primary" onclick="Products.clearFilters()">Clear Filters</button>
        </div>
      `;
      return;
    }

    // Apply view class to container
    grid.className = this.currentView === 'list' ? 'products-list' : 'products-grid';

    grid.innerHTML = productsToShow
      .map((product) => {
        const discountPercent = product.originalPrice
          ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
          : 0;

        const stockStatus =
          product.stockQuantity === 0
            ? 'out-of-stock'
            : product.stockQuantity < 5
              ? 'low-stock'
              : 'in-stock';

        const stockBadge =
          product.stockQuantity === 0
            ? '<span class="badge badge-danger">Out of Stock</span>'
            : product.stockQuantity < 5
              ? `<span class="badge badge-warning">Only ${product.stockQuantity} left</span>`
              : '';

        return `
      <div class="product-card" data-product-id="${product.id}" data-stock="${stockStatus}">
        <div class="product-image">
          <img src="${product.images[0]}" alt="${product.name}" onerror="this.src='/assets/images/placeholder.jpg'">
          ${product.featured ? '<span class="badge featured">Featured</span>' : ''}
          ${discountPercent > 0 ? `<span class="badge badge-sale">-${discountPercent}%</span>` : ''}
          ${stockBadge}
          ${product.requiresMeasurements ? '<span class="badge badge-info">Measurements Required</span>' : ''}
          ${product.customizable ? '<span class="badge badge-custom">Customizable</span>' : ''}
        </div>
        <div class="product-info">
          <h3>${product.name}</h3>
          <p class="product-fabric">${product.fabric} • ${product.pattern}</p>
          ${this.currentView === 'list' ? `<p class="product-description-short">${product.description.substring(0, 150)}...</p>` : ''}
          <div class="product-rating">
            ${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}
            <span>(${product.reviews})</span>
          </div>
          <div class="product-price">
            ${product.originalPrice ? `<span class="original-price">${Formatter.currency(product.originalPrice)}</span>` : ''}
            <span class="current-price">${Formatter.currency(product.price)}</span>
          </div>
          ${product.deliveryTime ? `<p class="delivery-time">⏱️ ${product.deliveryTime}</p>` : ''}
          ${product.madeToOrder ? '<p class="made-to-order">🎨 Made to Order</p>' : ''}
          <button class="btn btn-primary add-to-cart-btn" 
                  data-product-id="${product.id}" 
                  ${product.stockQuantity === 0 ? 'disabled' : ''}>
            ${product.stockQuantity === 0 ? 'Out of Stock' : product.inStock ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>
    `;
      })
      .join('');

    // Attach event listeners to add-to-cart buttons
    grid.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const productId = e.target.getAttribute('data-product-id');
        this.handleAddToCart(productId);
      });
    });

    this.renderPagination();
  },

  // Render pagination controls
  renderPagination() {
    const paginationContainer = document.getElementById('pagination');
    if (!paginationContainer || this.pagination.totalPages <= 1) {
      if (paginationContainer) paginationContainer.innerHTML = '';
      return;
    }

    const currentPage = this.pagination.currentPage;
    const totalPages = this.pagination.totalPages;
    let pages = [];

    // Always show first page
    pages.push(1);

    // Show pages around current page
    for (
      let i = Math.max(2, currentPage - 1);
      i <= Math.min(totalPages - 1, currentPage + 1);
      i++
    ) {
      if (!pages.includes(i)) pages.push(i);
    }

    // Always show last page
    if (!pages.includes(totalPages)) pages.push(totalPages);

    paginationContainer.innerHTML = `
      <button class="btn btn-pagination" 
              onclick="Products.goToPage(${currentPage - 1})"
              ${currentPage === 1 ? 'disabled' : ''}>
        Previous
      </button>
      ${pages
        .map((page, index) => {
          const prevPage = pages[index - 1];
          const gap =
            prevPage && page - prevPage > 1 ? '<span class="pagination-ellipsis">...</span>' : '';
          return `
            ${gap}
            <button class="btn btn-pagination ${page === currentPage ? 'active' : ''}"
                    onclick="Products.goToPage(${page})">
              ${page}
            </button>
          `;
        })
        .join('')}
      <button class="btn btn-pagination"
              onclick="Products.goToPage(${currentPage + 1})"
              ${currentPage === totalPages ? 'disabled' : ''}>
        Next
      </button>
    `;
  },

  // Navigate to specific page
  goToPage(page) {
    if (page < 1 || page > this.pagination.totalPages) return;
    this.pagination.currentPage = page;
    this.renderProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  // Clear all filters
  clearFilters() {
    this.filters = { fabric: '', pattern: '', priceRange: '', inStock: false, tags: [] };
    this.currentCategory = 'all';
    this.searchQuery = '';
    this.currentSort = 'featured';
    this.pagination.currentPage = 1;

    // Reset UI elements
    const searchInput = document.getElementById('product-search');
    if (searchInput) searchInput.value = '';

    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) sortSelect.value = 'featured';

    // Reset filter inputs
    document.querySelectorAll('input[name="fabric"]').forEach((input) => (input.checked = false));
    document.querySelectorAll('input[name="pattern"]').forEach((input) => (input.checked = false));
    document
      .querySelectorAll('input[name="priceRange"]')
      .forEach((input) => (input.checked = false));

    this.updateURL();
    this.filterProducts();
  },

  // Render featured products on home page
  renderFeaturedProducts() {
    const grid = document.getElementById('featured-products');
    if (!grid) return;

    const featured = this.allProducts.filter((p) => p.featured).slice(0, 6);

    grid.innerHTML = featured
      .map(
        (product) => `
      <div class="product-card featured" data-product-id="${product.id}">
        <div class="product-image">
          <img src="${product.images[0]}" alt="${product.name}" onerror="this.src='/assets/images/placeholder.jpg'">
          <span class="badge featured">Featured</span>
        </div>
        <div class="product-info">
          <h3>${product.name}</h3>
          <p class="product-fabric">${product.fabric} • ${product.pattern}</p>
          <div class="product-rating">
            ${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}
            <span>(${product.reviews})</span>
          </div>
          <div class="product-price">${Formatter.currency(product.price)}</div>
          <button class="btn btn-primary add-to-cart-btn" data-product-id="${product.id}">
            Add to Cart
          </button>
        </div>
      </div>
    `
      )
      .join('');

    // Attach event listeners
    grid.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const productId = e.target.getAttribute('data-product-id');
        this.handleAddToCart(productId);
      });
    });
  },

  /**
   * Get product by ID
   * @param {string} productId - The product ID
   * @returns {Object} Product object
   */
  getProductById(productId) {
    return this.allProducts.find((p) => p.id === productId);
  },

  // Populate filter dropdowns
  populateFilters() {
    // Extract unique fabrics
    const fabrics = [...new Set(this.allProducts.map((p) => p.fabric))];
    const fabricFilter = document.getElementById('fabric-filter');
    if (fabricFilter) {
      fabrics.forEach((fabric) => {
        const option = document.createElement('option');
        option.value = fabric;
        option.textContent = fabric;
        fabricFilter.appendChild(option);
      });
    }

    // Extract unique patterns
    const patterns = [...new Set(this.allProducts.map((p) => p.pattern))];
    const patternFilter = document.getElementById('pattern-filter');
    if (patternFilter) {
      patterns.forEach((pattern) => {
        const option = document.createElement('option');
        option.value = pattern;
        option.textContent = pattern;
        patternFilter.appendChild(option);
      });
    }
  },

  /**
   * Handle add to cart button click
   * @param {string} productId - Product ID to add
   */
  handleAddToCart(productId) {
    const product = this.getProductById(productId);
    if (!product) return;

    // Import Cart module dynamically to avoid circular dependency
    import('./cart.js').then(({ Cart }) => {
      Cart.addItem(product);
    });
  },
};
