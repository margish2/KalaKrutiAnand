/**
 * Inventory API Routes
 * RESTful endpoints for inventory management
 */

const express = require('express');
const router = express.Router();
const db = require('../database/database');

/**
 * GET /api/inventory
 * Get all inventory
 */
router.get('/', (req, res) => {
  try {
    const inventory = db.getAllInventory();

    res.json({
      success: true,
      data: inventory,
      count: inventory.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/inventory/:productId
 * Get inventory for specific product
 */
router.get('/:productId', (req, res) => {
  try {
    const inventory = db.getInventory(req.params.productId);

    res.json({
      success: true,
      data: inventory,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/inventory/:productId/add
 * Add stock to product
 */
router.post('/:productId/add', (req, res) => {
  try {
    const { quantity, reason, reference } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Valid quantity is required',
      });
    }

    const result = db.updateInventory(
      req.params.productId,
      'add',
      quantity,
      reason || 'restock',
      reference
    );

    res.json({
      success: true,
      message: `Added ${quantity} units to inventory`,
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/inventory/:productId/remove
 * Remove stock from product
 */
router.post('/:productId/remove', (req, res) => {
  try {
    const { quantity, reason, reference } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Valid quantity is required',
      });
    }

    const result = db.updateInventory(
      req.params.productId,
      'remove',
      quantity,
      reason || 'sale',
      reference
    );

    res.json({
      success: true,
      message: `Removed ${quantity} units from inventory`,
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/inventory/:productId/reserve
 * Reserve stock for cart/checkout
 */
router.post('/:productId/reserve', (req, res) => {
  try {
    const { quantity, reference } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Valid quantity is required',
      });
    }

    const result = db.updateInventory(
      req.params.productId,
      'reserve',
      quantity,
      'cart-reservation',
      reference
    );

    res.json({
      success: true,
      message: `Reserved ${quantity} units`,
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/inventory/:productId/release
 * Release reserved stock
 */
router.post('/:productId/release', (req, res) => {
  try {
    const { quantity, reference } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Valid quantity is required',
      });
    }

    const result = db.updateInventory(
      req.params.productId,
      'release',
      quantity,
      'reservation-released',
      reference
    );

    res.json({
      success: true,
      message: `Released ${quantity} reserved units`,
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

module.exports = router;
