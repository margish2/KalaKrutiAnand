/**
 * Product API Routes
 * RESTful endpoints for product management
 */

const express = require('express');
const router = express.Router();
const db = require('../database/database');

// ==================== PRODUCTS ====================

/**
 * GET /api/products
 * Get all products with filtering, sorting, and pagination
 */
router.get('/', (req, res) => {
  try {
    const filters = {
      category: req.query.category,
      status: req.query.status,
      featured: req.query.featured === 'true',
      bestseller: req.query.bestseller === 'true',
      newArrival: req.query.newArrival === 'true',
      inStock: req.query.inStock === 'true',
      search: req.query.search,
      sortBy: req.query.sortBy,
      page: req.query.page,
      limit: req.query.limit,
    };

    const result = db.getProducts(filters);

    res.json({
      success: true,
      data: result.products,
      pagination: result.pagination,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/products/stats
 * Get product statistics
 */
router.get('/stats', (req, res) => {
  try {
    const stats = db.getStats();

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/products/low-stock
 * Get products with low stock
 */
router.get('/low-stock', (req, res) => {
  try {
    const products = db.getLowStockProducts();

    res.json({
      success: true,
      data: products,
      count: products.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/products/out-of-stock
 * Get out of stock products
 */
router.get('/out-of-stock', (req, res) => {
  try {
    const products = db.getOutOfStockProducts();

    res.json({
      success: true,
      data: products,
      count: products.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/products/search
 * Search products
 */
router.get('/search', (req, res) => {
  try {
    const query = req.query.q;
    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Search query is required',
      });
    }

    const filters = {
      category: req.query.category,
      sortBy: req.query.sortBy,
      page: req.query.page,
      limit: req.query.limit,
    };

    const result = db.searchProducts(query, filters);

    res.json({
      success: true,
      query,
      data: result.products,
      pagination: result.pagination,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/products/:id
 * Get single product by ID
 */
router.get('/:id', (req, res) => {
  try {
    const product = db.getProduct(req.params.id);

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/products/sku/:sku
 * Get product by SKU
 */
router.get('/sku/:sku', (req, res) => {
  try {
    const product = db.getProductBySKU(req.params.sku);

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/products
 * Create new product
 */
router.post('/', (req, res) => {
  try {
    const product = db.createProduct(req.body);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * PUT /api/products/:id
 * Update product
 */
router.put('/:id', (req, res) => {
  try {
    const product = db.updateProduct(req.params.id, req.body);

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * DELETE /api/products/:id
 * Delete product
 */
router.delete('/:id', (req, res) => {
  try {
    const result = db.deleteProduct(req.params.id);

    res.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message,
    });
  }
});

module.exports = router;
