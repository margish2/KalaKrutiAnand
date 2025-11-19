/**
 * Products Module
 * Handles product catalog, filtering, and display
 */

import { API } from '../utils/api.js';
import { Formatter } from '../utils/formatter.js';

export const Products = {
  allProducts: [],
  filteredProducts: [],
  filters: {
    fabric: '',
    pattern: '',
    priceRange: '',
  },

  /**
   * Initialize products module
   */
  async init() {
    console.log('🛍️ Products module initializing...');

    try {
      await this.loadProducts();
      this.populateFilters();
      this.setupFilterListeners();
      this.renderProducts();
      this.renderFeaturedProducts();
      console.log('✅ Products initialized');
    } catch (error) {
      console.error('❌ Products initialization failed:', error);
    }
  },

  /**
   * Load products from data source
   */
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

  /**
   * Set up filter event listeners
   */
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

  /**
   * Filter products based on current filter state
   */
  filterProducts() {
    this.filteredProducts = this.allProducts.filter((product) => {
      // Filter by fabric
      if (this.filters.fabric && product.fabric !== this.filters.fabric) {
        return false;
      }

      // Filter by pattern
      if (this.filters.pattern && product.pattern !== this.filters.pattern) {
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

      return true;
    });

    console.log(`🔍 Filtered to ${this.filteredProducts.length} products`);
    this.renderProducts();
  },

  /**
   * Render products to catalog grid
   */
  renderProducts() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    if (this.filteredProducts.length === 0) {
      grid.innerHTML = '<p class="no-products">No products found matching your criteria.</p>';
      return;
    }

    grid.innerHTML = this.filteredProducts
      .map(
        (product) => `
      <div class="product-card" data-product-id="${product.id}">
        <div class="product-image">
          <img src="${product.images[0]}" alt="${product.name}" onerror="this.src='/assets/images/placeholder.jpg'">
          ${!product.inStock ? '<span class="badge out-of-stock">Out of Stock</span>' : ''}
          ${product.featured ? '<span class="badge featured">Featured</span>' : ''}
        </div>
        <div class="product-info">
          <h3>${product.name}</h3>
          <p class="product-fabric">${product.fabric} • ${product.pattern}</p>
          <div class="product-rating">
            ${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}
            <span>(${product.reviews})</span>
          </div>
          <div class="product-price">${Formatter.currency(product.price)}</div>
          <button class="btn btn-primary add-to-cart-btn" 
                  data-product-id="${product.id}" 
                  ${!product.inStock ? 'disabled' : ''}>
            ${product.inStock ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>
    `
      )
      .join('');

    // Attach event listeners to add-to-cart buttons
    grid.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const productId = e.target.getAttribute('data-product-id');
        this.handleAddToCart(productId);
      });
    });
  },

  /**
   * Render featured products on home page
   */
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

  /**
   * Populate filter dropdowns
   */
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
