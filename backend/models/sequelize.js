/**
 * Sequelize Models
 * PostgreSQL database models using Sequelize ORM
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

// ==================== PRODUCT MODEL ====================
const Product = sequelize.define(
  'Product',
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => 'prod_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    },
    sku: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
    shortDescription: {
      type: DataTypes.STRING(500),
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    subcategory: {
      type: DataTypes.STRING,
    },

    // Pricing
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    compareAtPrice: {
      type: DataTypes.DECIMAL(10, 2),
    },
    currency: {
      type: DataTypes.STRING(3),
      defaultValue: 'INR',
    },
    discount: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0,
    },

    // Images
    images: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    thumbnail: {
      type: DataTypes.STRING,
    },

    // Inventory
    stockQuantity: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    lowStockThreshold: {
      type: DataTypes.INTEGER,
      defaultValue: 5,
    },
    trackInventory: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    allowBackorder: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    // Product attributes
    colors: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    sizes: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    fabrics: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    customizable: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    // SEO & Metadata
    tags: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    metaTitle: {
      type: DataTypes.STRING,
    },
    metaDescription: {
      type: DataTypes.TEXT,
    },

    // Status
    status: {
      type: DataTypes.ENUM('active', 'draft', 'archived'),
      defaultValue: 'active',
    },
    featured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    bestseller: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    newArrival: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    // Additional fields
    weight: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
    },
    dimensions: {
      type: DataTypes.JSONB,
      defaultValue: { length: 0, width: 0, height: 0 },
    },
    vendor: {
      type: DataTypes.STRING,
      defaultValue: 'Chaniya Choli Couture',
    },
  },
  {
    tableName: 'products',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

// ==================== CATEGORY MODEL ====================
const Category = sequelize.define(
  'Category',
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => 'cat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    slug: {
      type: DataTypes.STRING,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
    },
    parentCategory: {
      type: DataTypes.STRING,
    },
    image: {
      type: DataTypes.STRING,
    },
    displayOrder: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    metaTitle: {
      type: DataTypes.STRING,
    },
    metaDescription: {
      type: DataTypes.TEXT,
    },
  },
  {
    tableName: 'categories',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

// ==================== INVENTORY MODEL ====================
const Inventory = sequelize.define(
  'Inventory',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    productId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: Product,
        key: 'id',
      },
    },
    sku: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    reserved: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    available: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    location: {
      type: DataTypes.STRING,
    },
    lastRestocked: {
      type: DataTypes.DATE,
    },
  },
  {
    tableName: 'inventory',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

// ==================== ORDER MODEL ====================
const Order = sequelize.define(
  'Order',
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => 'order_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    },
    orderNumber: {
      type: DataTypes.STRING,
      unique: true,
    },
    userId: {
      type: DataTypes.STRING,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // Customer info
    customer: {
      type: DataTypes.JSONB,
      allowNull: false,
    },

    // Order items
    items: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },

    // Pricing
    subtotal: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    shipping: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
    },
    tax: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
    },
    discount: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
    },
    total: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING(3),
      defaultValue: 'INR',
    },

    // Shipping
    shippingAddress: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    shippingMethod: {
      type: DataTypes.STRING,
    },
    trackingNumber: {
      type: DataTypes.STRING,
    },

    // Payment
    paymentMethod: {
      type: DataTypes.STRING,
    },
    paymentStatus: {
      type: DataTypes.ENUM(
        'pending',
        'screenshot_submitted',
        'payment_verified',
        'paid',
        'failed',
        'refunded'
      ),
      defaultValue: 'pending',
    },
    paymentTransactionId: {
      type: DataTypes.STRING,
    },

    // Zelle-specific payment fields
    paymentScreenshotUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    zelleTransactionId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    paymentVerifiedBy: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    paymentVerifiedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // Order status
    status: {
      type: DataTypes.ENUM(
        'pending',
        'confirmed',
        'processing',
        'shipped',
        'delivered',
        'cancelled',
        'refunded'
      ),
      defaultValue: 'pending',
    },

    // Notes
    notes: {
      type: DataTypes.TEXT,
    },
    customerNote: {
      type: DataTypes.TEXT,
    },

    // Dates
    confirmedAt: {
      type: DataTypes.DATE,
    },
    shippedAt: {
      type: DataTypes.DATE,
    },
    deliveredAt: {
      type: DataTypes.DATE,
    },
    cancelledAt: {
      type: DataTypes.DATE,
    },
  },
  {
    tableName: 'orders',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

// ==================== NEWSLETTER SUBSCRIBER MODEL ====================
const NewsletterSubscriber = sequelize.define(
  'NewsletterSubscriber',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    email: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
      validate: {
        isEmail: true,
      },
    },
    name: {
      type: DataTypes.STRING,
    },
    status: {
      type: DataTypes.ENUM('subscribed', 'unsubscribed'),
      defaultValue: 'subscribed',
    },
    source: {
      type: DataTypes.STRING,
    },
    preferences: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },
    subscribedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    unsubscribedAt: {
      type: DataTypes.DATE,
    },
  },
  {
    tableName: 'newsletter_subscribers',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

// ==================== CHAT CONVERSATION MODEL ====================
const ChatConversation = sequelize.define(
  'ChatConversation',
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => 'conv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    },
    customerId: {
      type: DataTypes.STRING,
    },
    customerName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    customerEmail: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('active', 'resolved', 'closed'),
      defaultValue: 'active',
    },
    assignedTo: {
      type: DataTypes.STRING,
    },
    tags: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    lastMessageAt: {
      type: DataTypes.DATE,
    },
  },
  {
    tableName: 'chat_conversations',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

// ==================== CHAT MESSAGE MODEL ====================
const ChatMessage = sequelize.define(
  'ChatMessage',
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    },
    conversationId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: ChatConversation,
        key: 'id',
      },
    },
    senderId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    senderType: {
      type: DataTypes.ENUM('customer', 'agent'),
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    read: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    readAt: {
      type: DataTypes.DATE,
    },
  },
  {
    tableName: 'chat_messages',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

// ==================== RELATIONSHIPS ====================

// Product - Inventory (One-to-One)
Product.hasOne(Inventory, { foreignKey: 'productId', as: 'inventory' });
Inventory.belongsTo(Product, { foreignKey: 'productId' });

// ChatConversation - ChatMessage (One-to-Many)
ChatConversation.hasMany(ChatMessage, { foreignKey: 'conversationId', as: 'messages' });
ChatMessage.belongsTo(ChatConversation, { foreignKey: 'conversationId' });

// ==================== EXPORTS ====================

module.exports = {
  Product,
  Category,
  Inventory,
  Order,
  NewsletterSubscriber,
  ChatConversation,
  ChatMessage,
};
