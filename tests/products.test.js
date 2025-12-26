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
});
