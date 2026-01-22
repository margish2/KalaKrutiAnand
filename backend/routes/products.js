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
router.get('/', async (req, res) => {
  try {
    const filters = {
      category: req.query.category,
      status: req.query.status,
      featured: req.query.featured === 'true',
      bestseller: req.query.bestseller === 'true',
      newArrival: req.query.newArrival === 'true',
      inStock: req.query.inStock === 'true',
      search: req.query.search,
      minPrice: req.query.minPrice ? parseFloat(req.query.minPrice) : undefined,
      maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice) : undefined,
      sortBy: req.query.sortBy,
      page: req.query.page,
      limit: req.query.limit,
    };

    const result = await db.getProducts(filters);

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
router.get('/stats', async (req, res) => {
  try {
    const allProducts = await db.getProducts({ limit: 10000, status: undefined });
    const lowStock = await db.getLowStockProducts();
    const outOfStock = await db.getOutOfStockProducts();

    res.json({
      success: true,
      data: {
        totalProducts: allProducts.pagination.total,
        lowStock: lowStock.length,
        outOfStock: outOfStock.length,
      },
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
router.get('/low-stock', async (req, res) => {
  try {
    const products = await db.getLowStockProducts();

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
router.get('/out-of-stock', async (req, res) => {
  try {
    const products = await db.getOutOfStockProducts();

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
router.get('/search', async (req, res) => {
  try {
    const query = req.query.q;
    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Search query is required',
      });
    }

    const filters = {
      search: query,
      category: req.query.category,
      sortBy: req.query.sortBy,
      page: req.query.page,
      limit: req.query.limit,
    };

    const result = await db.getProducts(filters);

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
router.get('/:id', async (req, res) => {
  try {
    const product = await db.getProduct(req.params.id);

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
router.get('/sku/:sku', async (req, res) => {
  try {
    const product = await db.getProductBySKU(req.params.sku);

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
router.post('/', async (req, res) => {
  try {
    const product = await db.createProduct(req.body);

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
router.put('/:id', async (req, res) => {
  try {
    const product = await db.updateProduct(req.params.id, req.body);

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
router.delete('/:id', async (req, res) => {
  try {
    const result = await db.deleteProduct(req.params.id);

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
