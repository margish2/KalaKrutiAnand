/**
 * Products Module
 * Handles product catalog, filtering, search, and display
 */

import { API } from '../utils/api.js';
import { Formatter } from '../utils/formatter.js';
import { analytics } from '../utils/analytics.js';

export const Products = {
  allProducts: [],
  filteredProducts: [],
  currentCategory: 'all',
  currentSort: 'featured',
  currentView: 'grid',
  searchQuery: '',
  currentFilters: {
    category: '',
    priceRange: '',
    search: '',
    inStock: false,
  },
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
      // Load from backend API
      const data = await API.getProducts();
      this.allProducts = data.products || [];
      console.log(`📦 Loaded ${this.allProducts.length} products from backend`);

      this.filteredProducts = [...this.allProducts];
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
      // Filter by category (support both currentCategory and currentFilters.category)
      const categoryFilter = this.currentFilters?.category || this.currentCategory;
      if (categoryFilter && categoryFilter !== 'all' && product.category !== categoryFilter) {
        return false;
      }

      // Filter by search query (support both searchQuery and currentFilters.search)
      const searchFilter = this.currentFilters?.search || this.searchQuery;
      if (searchFilter) {
        const query = searchFilter.toLowerCase();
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

      // Filter by stock (support both filters.inStock and currentFilters.inStock)
      const inStockFilter = this.currentFilters?.inStock ?? this.filters.inStock;
      if (inStockFilter && !product.inStock) {
        return false;
      }

      // Filter by price range (support both filters.priceRange and currentFilters.priceRange)
      const priceRangeFilter = this.currentFilters?.priceRange || this.filters.priceRange;
      if (priceRangeFilter) {
        const [min, max] = priceRangeFilter.split('-').map(Number);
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
  sortProducts(sortOption) {
    // Support both parameter and this.currentSort
    const sortBy = sortOption || this.currentSort;

    switch (sortBy) {
      case 'price-low':
      case 'price-asc':
        this.filteredProducts.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
      case 'price-desc':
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

  /**
   * Reset all filters to default values
   */
  resetFilters() {
    this.currentFilters = {
      category: '',
      priceRange: '',
      search: '',
      inStock: false,
    };
    this.filters = {
      fabric: '',
      pattern: '',
      priceRange: '',
      inStock: false,
      tags: [],
    };
    this.currentCategory = 'all';
    this.searchQuery = '';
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

    // Track analytics event
    analytics.addToCart(product, 1);

    // Import Cart module dynamically to avoid circular dependency
    import('./cart.js').then(({ Cart }) => {
      Cart.addItem(product);
    });
  },

  // Show product detail modal
  showProductDetail(productId) {
    const product = this.getProductById(productId);
    if (!product) {
      console.error('Product not found:', productId);
      return;
    }

    // Track product view
    analytics.productView(product);

    // Create modal overlay
    const modal = document.createElement('div');
    modal.className = 'product-detail-modal';
    modal.innerHTML = `
      <div class="modal-overlay" onclick="Products.closeProductDetail()"></div>
      <div class="modal-content">
        <button class="modal-close" onclick="Products.closeProductDetail()">×</button>
        
        <div class="product-detail-container">
          <!-- Image Gallery -->
          <div class="product-gallery">
            <div class="gallery-main">
              <img id="main-product-image" src="${product.images[0]}" alt="${product.name}">
              ${product.featured ? '<span class="badge featured">Featured</span>' : ''}
              ${this.calculateDiscountBadge(product)}
              ${product.stockQuantity === 0 ? '<span class="badge badge-danger">Out of Stock</span>' : ''}
              ${product.stockQuantity > 0 && product.stockQuantity < 5 ? `<span class="badge badge-warning">Only ${product.stockQuantity} left</span>` : ''}
            </div>
            <div class="gallery-thumbnails">
              ${product.images
                .map(
                  (img, index) => `
                <img src="${img}" 
                     alt="${product.name} ${index + 1}" 
                     class="thumbnail ${index === 0 ? 'active' : ''}"
                     onclick="Products.changeMainImage('${img}', event)">
              `
                )
                .join('')}
            </div>
          </div>

          <!-- Product Info -->
          <div class="product-info-detail">
            <h2 class="product-title">${product.name}</h2>
            <div class="product-sku">SKU: ${product.sku || product.id}</div>
            
            ${
              product.rating
                ? `
              <div class="product-rating-detail">
                <span class="stars">${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}</span>
                <span class="rating-value">${product.rating.toFixed(1)}</span>
                <span class="review-count">(${product.reviews} reviews)</span>
              </div>
            `
                : ''
            }

            <div class="product-price-detail">
              ${product.originalPrice ? `<span class="original-price">${Formatter.currency(product.originalPrice)}</span>` : ''}
              <span class="current-price">${Formatter.currency(product.price)}</span>
              ${product.originalPrice ? `<span class="discount-badge">Save ${this.calculateDiscountPercent(product)}%</span>` : ''}
            </div>

            <p class="product-description">${product.description}</p>

            <!-- Product Details -->
            <div class="product-details-list">
              <div class="detail-item">
                <span class="detail-label">Fabric:</span>
                <span class="detail-value">${product.fabric}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Pattern:</span>
                <span class="detail-value">${product.pattern}</span>
              </div>
              ${
                product.weight
                  ? `
                <div class="detail-item">
                  <span class="detail-label">Weight:</span>
                  <span class="detail-value">${product.weight}g</span>
                </div>
              `
                  : ''
              }
              ${
                product.deliveryTime
                  ? `
                <div class="detail-item">
                  <span class="detail-label">Delivery Time:</span>
                  <span class="detail-value">${product.deliveryTime}</span>
                </div>
              `
                  : ''
              }
              <div class="detail-item">
                <span class="detail-label">Stock Status:</span>
                <span class="detail-value ${product.stockQuantity === 0 ? 'text-danger' : product.stockQuantity < 5 ? 'text-warning' : 'text-success'}">
                  ${product.stockQuantity === 0 ? 'Out of Stock' : product.stockQuantity < 5 ? `Only ${product.stockQuantity} left` : 'In Stock'}
                </span>
              </div>
            </div>

            ${
              product.requiresMeasurements
                ? `
              <div class="measurements-notice">
                <strong>📏 Custom Measurements Required</strong>
                <p>This product requires your body measurements for a perfect fit. You'll be prompted to enter your measurements when adding to cart.</p>
                <a href="#customizer" class="btn btn-link">View Measurement Guide</a>
              </div>
            `
                : ''
            }

            ${
              product.customizable
                ? `
              <div class="customization-notice">
                <strong>🎨 Customizable Product</strong>
                <p>This design can be customized with your choice of colors and fabrics. Contact us for customization options.</p>
              </div>
            `
                : ''
            }

            ${
              product.madeToOrder
                ? `
              <div class="made-to-order-notice">
                <strong>✨ Made to Order</strong>
                <p>This item is crafted especially for you after your order is placed. Delivery time: ${product.deliveryTime || '2-3 weeks'}</p>
              </div>
            `
                : ''
            }

            <!-- Size Selector (if applicable) -->
            ${
              product.sizes && product.sizes.length > 0
                ? `
              <div class="size-selector">
                <label class="size-label">Select Size:</label>
                <div class="size-options">
                  ${product.sizes
                    .map(
                      (size) => `
                    <button class="size-option" data-size="${size}" onclick="Products.selectSize('${size}', event)">
                      ${size}
                    </button>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
                : ''
            }

            <!-- Color Selector (if applicable) -->
            ${
              product.colors && product.colors.length > 1
                ? `
              <div class="color-selector">
                <label class="color-label">Available Colors:</label>
                <div class="color-options">
                  ${product.colors
                    .map(
                      (color, index) => `
                    <button class="color-option ${index === 0 ? 'active' : ''}" 
                            data-color="${color}" 
                            onclick="Products.selectColor('${color}', event)"
                            title="${color}">
                      <span class="color-swatch" style="background-color: ${color.toLowerCase()}"></span>
                    </button>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
                : ''
            }

            <!-- Add to Cart Section -->
            <div class="add-to-cart-section">
              <div class="quantity-selector">
                <label>Quantity:</label>
                <button class="qty-btn" onclick="Products.decreaseQuantity()">-</button>
                <input type="number" id="product-quantity" value="1" min="1" max="${product.stockQuantity || 10}">
                <button class="qty-btn" onclick="Products.increaseQuantity(${product.stockQuantity || 10})">+</button>
              </div>
              
              <button class="btn btn-primary btn-large add-to-cart-detail" 
                      onclick="Products.addToCartFromDetail('${product.id}')"
                      ${product.stockQuantity === 0 ? 'disabled' : ''}>
                ${product.stockQuantity === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
            </div>

            <!-- Product Tags -->
            ${
              product.tags && product.tags.length > 0
                ? `
              <div class="product-tags">
                ${product.tags.map((tag) => `<span class="tag">#${tag}</span>`).join('')}
              </div>
            `
                : ''
            }
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';

    // Store selected options
    this.selectedSize = product.sizes ? product.sizes[0] : null;
    this.selectedColor = product.colors ? product.colors[0] : null;
  },

  // Close product detail modal
  closeProductDetail() {
    const modal = document.querySelector('.product-detail-modal');
    if (modal) {
      modal.remove();
      document.body.style.overflow = '';
    }
  },

  // Change main product image
  changeMainImage(imageSrc, event) {
    const mainImage = document.getElementById('main-product-image');
    if (mainImage) {
      mainImage.src = imageSrc;
    }

    // Update active thumbnail
    document.querySelectorAll('.gallery-thumbnails .thumbnail').forEach((thumb) => {
      thumb.classList.remove('active');
    });
    if (event && event.target) {
      event.target.classList.add('active');
    }
  },

  // Select product size
  selectSize(size, event) {
    this.selectedSize = size;
    document.querySelectorAll('.size-option').forEach((btn) => {
      btn.classList.remove('active');
    });
    if (event && event.target) {
      event.target.classList.add('active');
    }
  },

  // Select product color
  selectColor(color, event) {
    this.selectedColor = color;
    document.querySelectorAll('.color-option').forEach((btn) => {
      btn.classList.remove('active');
    });
    if (event && event.target) {
      event.target.classList.add('active');
    }
  },

  // Increase quantity
  increaseQuantity(maxQty) {
    const input = document.getElementById('product-quantity');
    if (input) {
      const currentValue = parseInt(input.value) || 1;
      if (currentValue < maxQty) {
        input.value = currentValue + 1;
      }
    }
  },

  // Decrease quantity
  decreaseQuantity() {
    const input = document.getElementById('product-quantity');
    if (input) {
      const currentValue = parseInt(input.value) || 1;
      if (currentValue > 1) {
        input.value = currentValue - 1;
      }
    }
  },

  // Add product to cart from detail page
  addToCartFromDetail(productId) {
    const product = this.getProductById(productId);
    if (!product) return;

    const quantityInput = document.getElementById('product-quantity');
    const quantity = quantityInput ? parseInt(quantityInput.value) || 1 : 1;

    // Check if measurements are required
    if (product.requiresMeasurements) {
      // Close modal and navigate to customizer
      this.closeProductDetail();
      alert(
        '📏 Custom Measurements Required\n\nThis product requires your body measurements for a perfect fit. You will be redirected to the measurement form.'
      );
      window.location.hash = '#customizer';
      return;
    }

    // Add to cart with selected options
    const cartItem = {
      ...product,
      quantity: quantity,
      selectedSize: this.selectedSize,
      selectedColor: this.selectedColor,
    };

    // eslint-disable-next-line no-undef
    if (typeof Cart !== 'undefined' && Cart.addItem) {
      // eslint-disable-next-line no-undef
      Cart.addItem(cartItem);
      this.closeProductDetail();
    } else {
      console.error('Cart module not available');
    }
  },

  // Calculate discount percentage
  calculateDiscountPercent(product) {
    if (!product.originalPrice) return 0;
    return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  },

  // Calculate discount badge HTML
  calculateDiscountBadge(product) {
    const percent = this.calculateDiscountPercent(product);
    return percent > 0 ? `<span class="badge badge-sale">-${percent}%</span>` : '';
  },
};
