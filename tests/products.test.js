/**
 * Products Module Tests
 * Tests for product catalog functionality
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Products } from '../frontend/js/modules/products.js';

// Mock API
vi.mock('../frontend/js/utils/api.js', () => ({
  API: {
    getProducts: vi.fn(() =>
      Promise.resolve({
        success: true,
        data: [
          {
            id: 'prod-1',
            name: 'Saree 1',
            price: 2000,
            category: 'sarees',
            inStock: true,
          },
          {
            id: 'prod-2',
            name: 'Saree 2',
            price: 3000,
            category: 'sarees',
            inStock: false,
          },
          {
            id: 'prod-3',
            name: 'Blouse 1',
            price: 500,
            category: 'blouses',
            inStock: true,
          },
        ],
      })
    ),
  },
}));

vi.mock('../frontend/js/utils/notify.js', () => ({
  Notify: {
    error: vi.fn(),
  },
}));

vi.mock('../frontend/js/utils/formatter.js', () => ({
  Formatter: {
    currency: vi.fn((amount) => `$${amount}`),
    formatDate: vi.fn((date) => date),
  },
}));

describe('Products Module', () => {
  beforeEach(() => {
    Products.allProducts = [];
    Products.filteredProducts = [];
    Products.currentFilters = {
      category: '',
      priceRange: '',
      search: '',
      inStock: false,
    };
    vi.clearAllMocks();
  });

  describe('filterProducts', () => {
    beforeEach(() => {
      Products.allProducts = [
        {
          id: 'prod-1',
          name: 'Red Saree',
          price: 2000,
          category: 'sarees',
          inStock: true,
        },
        {
          id: 'prod-2',
          name: 'Blue Saree',
          price: 3000,
          category: 'sarees',
          inStock: false,
        },
        {
          id: 'prod-3',
          name: 'Green Blouse',
          price: 500,
          category: 'blouses',
          inStock: true,
        },
      ];
    });

    it('should filter by category', () => {
      Products.currentFilters.category = 'sarees';
      Products.filterProducts();

      expect(Products.filteredProducts).toHaveLength(2);
      expect(Products.filteredProducts.every((p) => p.category === 'sarees')).toBe(true);
    });

    it('should filter by stock availability', () => {
      Products.currentFilters.inStock = true;
      Products.filterProducts();

      expect(Products.filteredProducts).toHaveLength(2);
      expect(Products.filteredProducts.every((p) => p.inStock === true)).toBe(true);
    });

    it('should filter by search term', () => {
      Products.currentFilters.search = 'red';
      Products.filterProducts();

      expect(Products.filteredProducts).toHaveLength(1);
      expect(Products.filteredProducts[0].name).toBe('Red Saree');
    });

    it('should filter by price range', () => {
      Products.currentFilters.priceRange = '0-1000';
      Products.filterProducts();

      expect(Products.filteredProducts).toHaveLength(1);
      expect(Products.filteredProducts[0].price).toBe(500);
    });

    it('should combine multiple filters', () => {
      Products.currentFilters.category = 'sarees';
      Products.currentFilters.inStock = true;
      Products.filterProducts();

      expect(Products.filteredProducts).toHaveLength(1);
      expect(Products.filteredProducts[0].id).toBe('prod-1');
    });

    it('should return all products when no filters applied', () => {
      Products.filterProducts();

      expect(Products.filteredProducts).toHaveLength(3);
    });
  });

  describe('sortProducts', () => {
    beforeEach(() => {
      Products.filteredProducts = [
        { id: 'prod-1', name: 'Alpha', price: 3000 },
        { id: 'prod-2', name: 'Beta', price: 1000 },
        { id: 'prod-3', name: 'Gamma', price: 2000 },
      ];
    });

    it('should sort by price low to high', () => {
      Products.sortProducts('price-asc');

      expect(Products.filteredProducts[0].price).toBe(1000);
      expect(Products.filteredProducts[2].price).toBe(3000);
    });

    it('should sort by price high to low', () => {
      Products.sortProducts('price-desc');

      expect(Products.filteredProducts[0].price).toBe(3000);
      expect(Products.filteredProducts[2].price).toBe(1000);
    });

    it('should sort by name A-Z', () => {
      Products.sortProducts('name-asc');

      expect(Products.filteredProducts[0].name).toBe('Alpha');
      expect(Products.filteredProducts[2].name).toBe('Gamma');
    });

    it('should sort by name Z-A', () => {
      Products.sortProducts('name-desc');

      expect(Products.filteredProducts[0].name).toBe('Gamma');
      expect(Products.filteredProducts[2].name).toBe('Alpha');
    });
  });

  describe('resetFilters', () => {
    it('should reset all filters to default', () => {
      Products.currentFilters = {
        category: 'sarees',
        priceRange: '1000-2000',
        search: 'test',
        inStock: true,
      };

      Products.resetFilters();

      expect(Products.currentFilters).toEqual({
        category: '',
        priceRange: '',
        search: '',
        inStock: false,
      });
    });
  });

  describe('updateResultsCount', () => {
    it('should update count display for multiple products', () => {
      document.body.innerHTML = '<div id="results-count"></div>';
      Products.filteredProducts = [{ id: 1 }, { id: 2 }, { id: 3 }];
      Products.updateResultsCount();
      expect(document.getElementById('results-count').textContent).toBe('Showing 3 products');
    });

    it('should update count display for single product', () => {
      document.body.innerHTML = '<div id="results-count"></div>';
      Products.filteredProducts = [{ id: 1 }];
      Products.updateResultsCount();
      expect(document.getElementById('results-count').textContent).toBe('Showing 1 product');
    });

    it('should handle missing element gracefully', () => {
      document.body.innerHTML = '';
      Products.filteredProducts = [{ id: 1 }];
      expect(() => Products.updateResultsCount()).not.toThrow();
    });
  });

  describe('applyFiltersFromURL', () => {
    it('should apply category from URL', () => {
      const mockURL = '?category=sarees';
      vi.stubGlobal('location', { search: mockURL });
      document.body.innerHTML = '<input id="product-search" />';

      Products.applyFiltersFromURL();

      expect(Products.currentCategory).toBe('sarees');
    });

    it('should apply search query from URL', () => {
      const mockURL = '?search=test&sort=price-asc';
      vi.stubGlobal('location', { search: mockURL });
      document.body.innerHTML = '<input id="product-search" />';

      Products.applyFiltersFromURL();

      expect(Products.searchQuery).toBe('test');
      expect(Products.currentSort).toBe('price-asc');
      expect(document.getElementById('product-search').value).toBe('test');
    });

    it('should use defaults when no URL params', () => {
      vi.stubGlobal('location', { search: '' });
      document.body.innerHTML = '<input id="product-search" />';

      Products.applyFiltersFromURL();

      expect(Products.currentCategory).toBe('all');
      expect(Products.searchQuery).toBe('');
      expect(Products.currentSort).toBe('featured');
    });
  });

  describe('filtering edge cases', () => {
    beforeEach(() => {
      document.body.innerHTML = '<div id="results-count"></div>';
      Products.allProducts = [
        {
          id: '1',
          name: 'Product 1',
          price: 1500,
          category: 'sarees',
          inStock: true,
          fabric: 'silk',
          pattern: 'floral',
          tags: ['wedding', 'premium'],
        },
        {
          id: '2',
          name: 'Product 2',
          price: 2500,
          category: 'blouses',
          inStock: false,
          fabric: 'cotton',
          pattern: 'plain',
          tags: ['casual'],
        },
      ];
      Products.currentCategory = 'all';
      Products.searchQuery = '';
      Products.filters = { fabric: '', pattern: '', priceRange: '', inStock: false, tags: [] };
    });

    it('should filter by fabric', () => {
      Products.filters.fabric = 'silk';
      Products.filterProducts();
      expect(Products.filteredProducts).toHaveLength(1);
      expect(Products.filteredProducts[0].fabric).toBe('silk');
    });

    it('should filter by pattern', () => {
      Products.filters.pattern = 'plain';
      Products.filterProducts();
      expect(Products.filteredProducts).toHaveLength(1);
      expect(Products.filteredProducts[0].pattern).toBe('plain');
    });

    it('should filter by tags', () => {
      Products.filters.tags = ['wedding'];
      Products.filterProducts();
      expect(Products.filteredProducts).toHaveLength(1);
      expect(Products.filteredProducts[0].tags).toContain('wedding');
    });

    it('should filter by price range with max', () => {
      Products.filters.priceRange = '1000-2000';
      Products.filterProducts();
      expect(Products.filteredProducts).toHaveLength(1);
      expect(Products.filteredProducts[0].price).toBe(1500);
    });

    it('should filter by price range without max (500+)', () => {
      Products.filters.priceRange = '2000';
      Products.filterProducts();
      expect(Products.filteredProducts).toHaveLength(1);
      expect(Products.filteredProducts[0].price).toBe(2500);
    });

    it('should handle search in description and tags', () => {
      Products.allProducts[0].description = 'Beautiful wedding saree';
      Products.searchQuery = 'wedding';
      Products.filterProducts();
      expect(Products.filteredProducts).toHaveLength(1);
    });

    it('should combine multiple filters', () => {
      Products.currentCategory = 'sarees';
      Products.filters.fabric = 'silk';
      Products.filters.inStock = true;
      Products.filterProducts();
      expect(Products.filteredProducts).toHaveLength(1);
      expect(Products.filteredProducts[0].id).toBe('1');
    });
  });

  describe('sorting edge cases', () => {
    beforeEach(() => {
      Products.filteredProducts = [
        { id: '1', name: 'Zebra', price: 1000, rating: 4.5, featured: false },
        { id: '2', name: 'Alpha', price: 2000, rating: 3.5, featured: true },
        { id: '3', name: 'Beta', price: 1500, rating: 5.0, featured: false },
      ];
    });

    it('should sort by rating', () => {
      Products.sortProducts('rating');
      expect(Products.filteredProducts[0].rating).toBe(5.0);
    });

    it('should sort by newest (id)', () => {
      Products.sortProducts('newest');
      expect(Products.filteredProducts[0].id).toBe('3');
    });

    it('should sort by featured', () => {
      Products.sortProducts('featured');
      expect(Products.filteredProducts[0].featured).toBe(true);
    });

    it('should handle products without rating', () => {
      Products.filteredProducts.push({ id: '4', name: 'No Rating', price: 1000 });
      Products.sortProducts('rating');
      expect(Products.filteredProducts[Products.filteredProducts.length - 1].id).toBe('4');
    });
  });
});
