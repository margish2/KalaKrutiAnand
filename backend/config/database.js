/**
 * Database Configuration
 * Sequelize PostgreSQL configuration
 */

const { Sequelize } = require('sequelize');
const pg = require('pg');
require('dotenv').config();

// Parse numeric/decimal pg types as JS floats instead of strings
pg.types.setTypeParser(1700, (val) => parseFloat(val)); // numeric / decimal
pg.types.setTypeParser(700, (val) => parseFloat(val)); // float4
pg.types.setTypeParser(701, (val) => parseFloat(val)); // float8

const sequelize = new Sequelize(
  process.env.DB_NAME || 'kalakruti_db',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',

    // Connection pool configuration
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },

    // Logging
    logging: process.env.NODE_ENV === 'development' ? console.log : false,

    // Timezone
    timezone: '+00:00',

    // Define default settings
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true,
    },
  }
);

// Test database connection
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✓ Database connection established successfully');
    return true;
  } catch (error) {
    console.error('✗ Unable to connect to database:', error.message);
    return false;
  }
};

// Sync database (create tables if they don't exist)
const syncDatabase = async (options = {}) => {
  try {
    await sequelize.sync(options);
    console.log('✓ Database synchronized');
  } catch (error) {
    console.error('✗ Database sync failed:', error.message);
    throw error;
  }
};

module.exports = {
  sequelize,
  testConnection,
  syncDatabase,
};
