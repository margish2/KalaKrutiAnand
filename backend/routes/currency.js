/**
 * Currency Conversion API Routes
 * Provides endpoints for multi-currency pricing and conversion
 */

const express = require('express');
const router = express.Router();

// Exchange rates (base: USD)
// TODO: Replace with live API integration (e.g., exchangerate-api.com)
const exchangeRates = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  INR: 83.33,
  AED: 3.67,
  CAD: 1.35,
  AUD: 1.52,
};

// Last updated timestamp
let lastUpdated = new Date().toISOString();

/**
 * GET /api/currency/rates
 * Get all current exchange rates
 */
router.get('/rates', (req, res) => {
  try {
    res.json({
      success: true,
      rates: exchangeRates,
      base: 'USD',
      lastUpdated,
    });
  } catch (error) {
    console.error('Error fetching rates:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch exchange rates',
    });
  }
});

/**
 * GET /api/currency/convert
 * Convert amount from one currency to another
 * Query params: amount, from, to
 */
router.get('/convert', (req, res) => {
  try {
    const { amount, from = 'USD', to = 'USD' } = req.query;

    // Validate input
    if (!amount || isNaN(amount)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid amount parameter',
      });
    }

    if (!exchangeRates[from] || !exchangeRates[to]) {
      return res.status(400).json({
        success: false,
        error: 'Invalid currency code',
        supportedCurrencies: Object.keys(exchangeRates),
      });
    }

    // Convert through USD (base currency)
    const amountFloat = parseFloat(amount);
    const amountInUSD = amountFloat / exchangeRates[from];
    const converted = amountInUSD * exchangeRates[to];

    res.json({
      success: true,
      amount: amountFloat,
      from,
      to,
      converted: parseFloat(converted.toFixed(2)),
      rate: parseFloat((exchangeRates[to] / exchangeRates[from]).toFixed(4)),
    });
  } catch (error) {
    console.error('Error converting currency:', error);
    res.status(500).json({
      success: false,
      error: 'Currency conversion failed',
    });
  }
});

/**
 * POST /api/currency/products/prices
 * Convert product prices to target currency
 * Body: { productIds: [...], currency: 'EUR' }
 */
router.post('/products/prices', async (req, res) => {
  try {
    const { productIds, currency = 'USD' } = req.body;

    if (!productIds || !Array.isArray(productIds)) {
      return res.status(400).json({
        success: false,
        error: 'productIds array is required',
      });
    }

    if (!exchangeRates[currency]) {
      return res.status(400).json({
        success: false,
        error: 'Invalid currency code',
        supportedCurrencies: Object.keys(exchangeRates),
      });
    }

    // TODO: Fetch actual product prices from database
    // For now, using mock data
    const products = productIds.map((id) => ({
      id,
      basePrice: 299.99, // USD
      baseCurrency: 'USD',
    }));

    // Convert prices
    const convertedProducts = products.map((product) => {
      const priceInUSD = product.basePrice / exchangeRates[product.baseCurrency];
      const convertedPrice = priceInUSD * exchangeRates[currency];

      return {
        id: product.id,
        price: parseFloat(convertedPrice.toFixed(2)),
        currency,
        originalPrice: product.basePrice,
        originalCurrency: product.baseCurrency,
      };
    });

    res.json({
      success: true,
      products: convertedProducts,
      currency,
      lastUpdated,
    });
  } catch (error) {
    console.error('Error converting product prices:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to convert product prices',
    });
  }
});

/**
 * GET /api/currency/supported
 * Get list of supported currencies
 */
router.get('/supported', (req, res) => {
  try {
    const currencies = Object.keys(exchangeRates).map((code) => ({
      code,
      rate: exchangeRates[code],
      symbol: getCurrencySymbol(code),
      name: getCurrencyName(code),
    }));

    res.json({
      success: true,
      currencies,
      base: 'USD',
      lastUpdated,
    });
  } catch (error) {
    console.error('Error fetching supported currencies:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch supported currencies',
    });
  }
});

/**
 * Helper: Get currency symbol
 */
function getCurrencySymbol(code) {
  const symbols = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    INR: '₹',
    AED: 'د.إ',
    CAD: 'CA$',
    AUD: 'A$',
  };
  return symbols[code] || code;
}

/**
 * Helper: Get currency name
 */
function getCurrencyName(code) {
  const names = {
    USD: 'US Dollar',
    EUR: 'Euro',
    GBP: 'British Pound',
    INR: 'Indian Rupee',
    AED: 'UAE Dirham',
    CAD: 'Canadian Dollar',
    AUD: 'Australian Dollar',
  };
  return names[code] || code;
}

/**
 * POST /api/currency/update-rates
 * Update exchange rates from external API
 * (Protected endpoint - requires admin authentication)
 */
router.post('/update-rates', async (req, res) => {
  try {
    // TODO: Add authentication middleware
    // TODO: Integrate with live currency API

    // Example: Using exchangerate-api.com
    // const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
    // const data = await response.json();
    // Update exchangeRates with data.rates

    res.json({
      success: true,
      message: 'Exchange rates updated',
      rates: exchangeRates,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error updating rates:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update exchange rates',
    });
  }
});

module.exports = router;
