/**
 * Category API Routes
 * RESTful endpoints for category management
 */

const express = require('express');
const router = express.Router();
const db = require('../database/database');

/**
 * GET /api/categories
 * Get all categories
 */
router.get('/', (req, res) => {
  try {
    const categories = db.getCategories();

    res.json({
      success: true,
      data: categories,
      count: categories.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/categories/:id
 * Get single category by ID
 */
router.get('/:id', (req, res) => {
  try {
    const category = db.getCategory(req.params.id);

    res.json({
      success: true,
      data: category,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/categories
 * Create new category
 */
router.post('/', (req, res) => {
  try {
    const category = db.createCategory(req.body);

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * PUT /api/categories/:id
 * Update category
 */
router.put('/:id', (req, res) => {
  try {
    const category = db.updateCategory(req.params.id, req.body);

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: category,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * DELETE /api/categories/:id
 * Delete category
 */
router.delete('/:id', (req, res) => {
  try {
    const result = db.deleteCategory(req.params.id);

    res.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

module.exports = router;
