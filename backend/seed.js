/**
 * Seed Script for Development
 * Populates the database with sample products
 */

const db = require('./database/database');

// Sample products
const sampleProducts = [
  {
    name: 'Royal Mirror Work Chaniya Choli',
    description: 'Traditional Gujarati mirror work with intricate embroidery. Perfect for Navratri celebrations.',
    shortDescription: 'Traditional mirror work chaniya choli',
    category: 'Chaniya Choli',
    price: 4999,
    compareAtPrice: 6999,
    discount: 28,
    images: [
      '/assets/images/products/cc-001-1.jpg',
      '/assets/images/products/cc-001-2.jpg'
    ],
    thumbnail: '/assets/images/products/cc-001-1.jpg',
    stockQuantity: 15,
    lowStockThreshold: 5,
    trackInventory: true,
    allowBackorder: false,
    colors: ['Red', 'Blue', 'Green'],
    sizes: ['S', 'M', 'L', 'XL'],
    fabrics: ['Cotton'],
    customizable: true,
    tags: ['mirror work', 'navratri', 'traditional', 'gujarati'],
    status: 'active',
    featured: true,
    bestseller: true,
    newArrival: false
  },
  {
    name: 'Bandhani Silk Lehenga Set',
    description: 'Authentic Rajasthani bandhani work on pure silk. Elegant and comfortable for all-day wear.',
    shortDescription: 'Pure silk bandhani lehenga',
    category: 'Lehenga',
    price: 7999,
    compareAtPrice: 9999,
    discount: 20,
    images: [
      '/assets/images/products/lh-001-1.jpg',
      '/assets/images/products/lh-001-2.jpg'
    ],
    thumbnail: '/assets/images/products/lh-001-1.jpg',
    stockQuantity: 8,
    lowStockThreshold: 3,
    trackInventory: true,
    allowBackorder: false,
    colors: ['Yellow', 'Pink', 'Orange'],
    sizes: ['S', 'M', 'L'],
    fabrics: ['Silk'],
    customizable: true,
    tags: ['bandhani', 'silk', 'wedding', 'festive'],
    status: 'active',
    featured: true,
    bestseller: false,
    newArrival: true
  },
  {
    name: 'Kutch Embroidery Chaniya Choli',
    description: 'Authentic Kutch embroidery with mirror detailing. Handcrafted by artisans from Gujarat.',
    shortDescription: 'Handcrafted Kutch embroidery',
    category: 'Chaniya Choli',
    price: 5499,
    compareAtPrice: 7499,
    discount: 27,
    images: [
      '/assets/images/products/cc-002-1.jpg',
      '/assets/images/products/cc-002-2.jpg'
    ],
    thumbnail: '/assets/images/products/cc-002-1.jpg',
    stockQuantity: 12,
    lowStockThreshold: 5,
    trackInventory: true,
    allowBackorder: true,
    colors: ['Black', 'Maroon', 'Navy Blue'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    fabrics: ['Cotton', 'Silk blend'],
    customizable: true,
    tags: ['kutch', 'embroidery', 'handcrafted', 'artisan'],
    status: 'active',
    featured: true,
    bestseller: true,
    newArrival: false
  },
  {
    name: 'Designer Banarasi Saree',
    description: 'Exquisite Banarasi silk saree with gold zari work. Perfect for weddings and special occasions.',
    shortDescription: 'Banarasi silk with gold zari',
    category: 'Sarees',
    price: 12999,
    compareAtPrice: 15999,
    discount: 19,
    images: [
      '/assets/images/products/sr-001-1.jpg',
      '/assets/images/products/sr-001-2.jpg'
    ],
    thumbnail: '/assets/images/products/sr-001-1.jpg',
    stockQuantity: 5,
    lowStockThreshold: 2,
    trackInventory: true,
    allowBackorder: false,
    colors: ['Red', 'Gold', 'Maroon'],
    sizes: ['One Size'],
    fabrics: ['Banarasi Silk'],
    customizable: false,
    tags: ['banarasi', 'silk', 'wedding', 'zari work'],
    status: 'active',
    featured: true,
    bestseller: true,
    newArrival: true
  },
  {
    name: 'Navratri Special Chaniya Choli',
    description: 'Vibrant colors perfect for Navratri celebrations. Lightweight and comfortable for dancing.',
    shortDescription: 'Lightweight Navratri special',
    category: 'Chaniya Choli',
    price: 3999,
    compareAtPrice: 4999,
    discount: 20,
    images: [
      '/assets/images/products/cc-003-1.jpg',
      '/assets/images/products/cc-003-2.jpg'
    ],
    thumbnail: '/assets/images/products/cc-003-1.jpg',
    stockQuantity: 20,
    lowStockThreshold: 8,
    trackInventory: true,
    allowBackorder: true,
    colors: ['Green', 'Yellow', 'Orange', 'Pink', 'Blue', 'Red', 'White', 'Grey', 'Purple'],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    fabrics: ['Cotton', 'Georgette'],
    customizable: true,
    tags: ['navratri', 'dandiya', 'lightweight', 'comfortable'],
    status: 'active',
    featured: false,
    bestseller: true,
    newArrival: false
  },
  {
    name: 'Handwoven Patola Saree',
    description: 'Authentic double ikat Patola saree from Patan. A masterpiece of traditional weaving.',
    shortDescription: 'Authentic Patola double ikat',
    category: 'Sarees',
    price: 18999,
    compareAtPrice: 24999,
    discount: 24,
    images: [
      '/assets/images/products/sr-002-1.jpg',
      '/assets/images/products/sr-002-2.jpg'
    ],
    thumbnail: '/assets/images/products/sr-002-1.jpg',
    stockQuantity: 3,
    lowStockThreshold: 1,
    trackInventory: true,
    allowBackorder: false,
    colors: ['Multi-color'],
    sizes: ['One Size'],
    fabrics: ['Pure Silk'],
    customizable: false,
    tags: ['patola', 'handwoven', 'double ikat', 'patan', 'luxury'],
    status: 'active',
    featured: true,
    bestseller: false,
    newArrival: true
  },
  {
    name: 'Contemporary Designer Lehenga',
    description: 'Modern design with traditional touch. Perfect for contemporary brides and festive occasions.',
    shortDescription: 'Contemporary bridal lehenga',
    category: 'Lehenga',
    price: 14999,
    compareAtPrice: 19999,
    discount: 25,
    images: [
      '/assets/images/products/lh-002-1.jpg',
      '/assets/images/products/lh-002-2.jpg'
    ],
    thumbnail: '/assets/images/products/lh-002-1.jpg',
    stockQuantity: 6,
    lowStockThreshold: 2,
    trackInventory: true,
    allowBackorder: false,
    colors: ['Pastel Pink', 'Mint Green', 'Lavender'],
    sizes: ['S', 'M', 'L'],
    fabrics: ['Georgette', 'Net'],
    customizable: true,
    tags: ['contemporary', 'bridal', 'designer', 'modern'],
    status: 'active',
    featured: true,
    bestseller: true,
    newArrival: true
  },
  {
    name: 'Traditional Oxidized Jewelry Set',
    description: 'Complete oxidized silver jewelry set. Includes necklace, earrings, and maang tikka.',
    shortDescription: 'Oxidized jewelry set',
    category: 'Accessories',
    price: 1999,
    compareAtPrice: 2999,
    discount: 33,
    images: [
      '/assets/images/products/acc-001-1.jpg',
      '/assets/images/products/acc-001-2.jpg'
    ],
    thumbnail: '/assets/images/products/acc-001-1.jpg',
    stockQuantity: 25,
    lowStockThreshold: 10,
    trackInventory: true,
    allowBackorder: true,
    colors: ['Silver'],
    sizes: ['One Size'],
    fabrics: [],
    customizable: false,
    tags: ['jewelry', 'oxidized', 'accessories', 'navratri'],
    status: 'active',
    featured: false,
    bestseller: true,
    newArrival: false
  }
];

// Seed function
async function seedDatabase() {
  console.log('🌱 Starting database seed...');

  try {
    // Clear existing data (optional - comment out to keep existing data)
    // db.clearAll();

    // Create products
    for (const productData of sampleProducts) {
      const product = db.createProduct(productData);
      console.log(`✅ Created: ${product.name} (${product.sku})`);
    }

    // Display stats
    const stats = db.getStats();
    console.log('\n📊 Database Statistics:');
    console.log(`   Products: ${stats.totalProducts}`);
    console.log(`   Categories: ${stats.categories}`);
    console.log(`   In Stock: ${stats.inStock}`);
    console.log(`   Low Stock: ${stats.lowStock}`);
    console.log(`   Out of Stock: ${stats.outOfStock}`);
    console.log(`   Total Value: ₹${stats.totalValue.toLocaleString('en-IN')}`);

    console.log('\n✅ Database seeded successfully!');
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

// Run seed
seedDatabase();
