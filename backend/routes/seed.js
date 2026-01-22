/**
 * Seed Routes
 * API endpoints for seeding database with sample data (development only)
 */

const express = require('express');
const router = express.Router();
const db = require('../database/database');

// Sample products data
const sampleProducts = [
  {
    name: 'Royal Mirror Work Chaniya Choli',
    description:
      'Traditional Gujarati mirror work with intricate embroidery. Perfect for Navratri celebrations.',
    shortDescription: 'Traditional mirror work chaniya choli',
    category: 'Chaniya Choli',
    price: 4999,
    compareAtPrice: 6999,
    discount: 28,
    images: ['/assets/images/products/cc-001-1.jpg', '/assets/images/products/cc-001-2.jpg'],
    thumbnail: '/assets/images/products/cc-001-1.jpg',
    stockQuantity: 15,
    lowStockThreshold: 5,
    colors: ['Red', 'Blue', 'Green'],
    sizes: ['S', 'M', 'L', 'XL'],
    fabrics: ['Cotton'],
    tags: ['mirror work', 'navratri', 'traditional', 'gujarati'],
    featured: true,
    bestseller: true,
  },
  {
    name: 'Bandhani Silk Lehenga Set',
    description:
      'Authentic Rajasthani bandhani work on pure silk. Elegant and comfortable for all-day wear.',
    shortDescription: 'Pure silk bandhani lehenga',
    category: 'Lehenga',
    price: 7999,
    compareAtPrice: 9999,
    discount: 20,
    images: ['/assets/images/products/lh-001-1.jpg', '/assets/images/products/lh-001-2.jpg'],
    thumbnail: '/assets/images/products/lh-001-1.jpg',
    stockQuantity: 8,
    lowStockThreshold: 3,
    colors: ['Yellow', 'Pink', 'Orange'],
    sizes: ['S', 'M', 'L'],
    fabrics: ['Silk'],
    tags: ['bandhani', 'silk', 'wedding', 'festive'],
    featured: true,
    newArrival: true,
  },
  {
    name: 'Kutch Embroidery Chaniya Choli',
    description:
      'Authentic Kutch embroidery with mirror detailing. Handcrafted by artisans from Gujarat.',
    shortDescription: 'Handcrafted Kutch embroidery',
    category: 'Chaniya Choli',
    price: 5499,
    compareAtPrice: 7499,
    discount: 27,
    images: ['/assets/images/products/cc-002-1.jpg', '/assets/images/products/cc-002-2.jpg'],
    thumbnail: '/assets/images/products/cc-002-1.jpg',
    stockQuantity: 12,
    lowStockThreshold: 5,
    allowBackorder: true,
    colors: ['Black', 'Maroon', 'Navy Blue'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    fabrics: ['Cotton', 'Silk blend'],
    tags: ['kutch', 'embroidery', 'handcrafted', 'artisan'],
    featured: true,
    bestseller: true,
  },
  {
    name: 'Designer Banarasi Saree',
    description:
      'Exquisite Banarasi silk saree with gold zari work. Perfect for weddings and special occasions.',
    shortDescription: 'Banarasi silk with gold zari',
    category: 'Sarees',
    price: 12999,
    compareAtPrice: 15999,
    discount: 19,
    images: ['/assets/images/products/sr-001-1.jpg', '/assets/images/products/sr-001-2.jpg'],
    thumbnail: '/assets/images/products/sr-001-1.jpg',
    stockQuantity: 5,
    lowStockThreshold: 2,
    colors: ['Red', 'Gold', 'Maroon'],
    sizes: ['One Size'],
    fabrics: ['Banarasi Silk'],
    tags: ['banarasi', 'silk', 'wedding', 'zari work'],
    featured: true,
    bestseller: true,
    newArrival: true,
  },
  {
    name: 'Navratri Special Chaniya Choli',
    description:
      'Vibrant colors perfect for Navratri celebrations. Lightweight and comfortable for dancing.',
    shortDescription: 'Lightweight Navratri special',
    category: 'Chaniya Choli',
    price: 3999,
    compareAtPrice: 4999,
    discount: 20,
    images: ['/assets/images/products/cc-003-1.jpg', '/assets/images/products/cc-003-2.jpg'],
    thumbnail: '/assets/images/products/cc-003-1.jpg',
    stockQuantity: 20,
    lowStockThreshold: 8,
    allowBackorder: true,
    colors: ['Green', 'Yellow', 'Orange', 'Pink', 'Blue', 'Red', 'White', 'Grey', 'Purple'],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    fabrics: ['Cotton', 'Georgette'],
    tags: ['navratri', 'dandiya', 'lightweight', 'comfortable'],
    bestseller: true,
  },
  {
    name: 'Handwoven Patola Saree',
    description:
      'Authentic double ikat Patola saree from Patan. A masterpiece of traditional weaving.',
    shortDescription: 'Authentic Patola double ikat',
    category: 'Sarees',
    price: 18999,
    compareAtPrice: 24999,
    discount: 24,
    images: ['/assets/images/products/sr-002-1.jpg', '/assets/images/products/sr-002-2.jpg'],
    thumbnail: '/assets/images/products/sr-002-1.jpg',
    stockQuantity: 3,
    lowStockThreshold: 1,
    colors: ['Multi-color'],
    sizes: ['One Size'],
    fabrics: ['Pure Silk'],
    tags: ['patola', 'handwoven', 'double ikat', 'patan', 'luxury'],
    featured: true,
    newArrival: true,
  },
  {
    name: 'Contemporary Designer Lehenga',
    description:
      'Modern design with traditional touch. Perfect for contemporary brides and festive occasions.',
    shortDescription: 'Contemporary bridal lehenga',
    category: 'Lehenga',
    price: 14999,
    compareAtPrice: 19999,
    discount: 25,
    images: ['/assets/images/products/lh-002-1.jpg', '/assets/images/products/lh-002-2.jpg'],
    thumbnail: '/assets/images/products/lh-002-1.jpg',
    stockQuantity: 6,
    lowStockThreshold: 2,
    colors: ['Pastel Pink', 'Mint Green', 'Lavender'],
    sizes: ['S', 'M', 'L'],
    fabrics: ['Georgette', 'Net'],
    tags: ['contemporary', 'bridal', 'designer', 'modern'],
    featured: true,
    bestseller: true,
    newArrival: true,
  },
  {
    name: 'Traditional Oxidized Jewelry Set',
    description:
      'Complete oxidized silver jewelry set. Includes necklace, earrings, and maang tikka.',
    shortDescription: 'Oxidized jewelry set',
    category: 'Accessories',
    price: 1999,
    compareAtPrice: 2999,
    discount: 33,
    images: ['/assets/images/products/acc-001-1.jpg', '/assets/images/products/acc-001-2.jpg'],
    thumbnail: '/assets/images/products/acc-001-1.jpg',
    stockQuantity: 25,
    lowStockThreshold: 10,
    allowBackorder: true,
    colors: ['Silver'],
    sizes: ['One Size'],
    tags: ['jewelry', 'oxidized', 'accessories', 'navratri'],
    bestseller: true,
  },
];

/**
 * POST /api/seed
 * Seed database with sample products (development only)
 */
router.post('/', async (req, res) => {
  try {
    // Only allow in development
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({
        success: false,
        error: 'Seeding is not allowed in production',
      });
    }

    const results = {
      created: 0,
      failed: 0,
      products: [],
    };

    // Create each product
    for (const productData of sampleProducts) {
      try {
        const product = await db.createProduct(productData);
        results.created++;
        results.products.push({
          id: product.id,
          sku: product.sku,
          name: product.name,
        });
      } catch (error) {
        results.failed++;
        console.error(`Failed to create ${productData.name}:`, error.message);
      }
    }

    // Get product count from database
    const allProducts = await db.getProducts({ limit: 1000 });

    res.json({
      success: true,
      message: `Database seeded: ${results.created} products created, ${results.failed} failed`,
      results,
      stats: {
        totalProducts: allProducts.pagination.total,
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
 * DELETE /api/seed
 * Clear all products (development only)
 */
router.delete('/', async (req, res) => {
  try {
    // Only allow in development
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({
        success: false,
        error: 'Clearing database is not allowed in production',
      });
    }

    // Get all products and delete them
    const products = await db.getProducts({ limit: 1000, status: undefined });
    for (const product of products.products) {
      await db.deleteProduct(product.id);
    }

    res.json({
      success: true,
      message: `Database cleared successfully. Deleted ${products.products.length} products.`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

module.exports = router;
