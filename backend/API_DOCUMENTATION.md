# KalaKruti Anand Backend API Documentation

## Overview

RESTful API for managing products, categories, and inventory for the KalaKruti Anand e-commerce platform.

**Base URL:** `http://localhost:3001/api`  
**Version:** 1.0.0  
**Format:** JSON

---

## Authentication

Currently using mock authentication. Future versions will implement JWT tokens.

---

## Products API

### Get All Products

```http
GET /api/products
```

**Query Parameters:**

- `category` (string) - Filter by category name
- `status` (string) - Filter by status: `active`, `draft`, `archived`
- `featured` (boolean) - Filter featured products
- `bestseller` (boolean) - Filter bestsellers
- `newArrival` (boolean) - Filter new arrivals
- `inStock` (boolean) - Filter in-stock products only
- `search` (string) - Search in name, description, tags
- `sortBy` (string) - Sort options: `price-asc`, `price-desc`, `name-asc`, `name-desc`, `newest`, `oldest`
- `page` (number) - Page number (default: 1)
- `limit` (number) - Items per page (default: 20)

**Response:**

```json
{
  "success": true,
  "data": [...products],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3,
    "hasMore": true
  }
}
```

### Get Single Product

```http
GET /api/products/:id
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "prod_123",
    "sku": "CCC-123456-ABC",
    "name": "Traditional Chaniya Choli",
    "description": "Elegant handcrafted chaniya choli...",
    "category": "Chaniya Choli",
    "price": 4999,
    "discountedPrice": 4499,
    "currency": "INR",
    "images": ["url1", "url2"],
    "stockQuantity": 15,
    "inStock": true,
    "lowStock": false,
    "colors": ["Red", "Blue"],
    "sizes": ["S", "M", "L"],
    "featured": true,
    "status": "active",
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
}
```

### Create Product

```http
POST /api/products
```

**Request Body:**

```json
{
  "name": "Traditional Chaniya Choli",
  "description": "Elegant handcrafted chaniya choli",
  "shortDescription": "Traditional festive wear",
  "category": "Chaniya Choli",
  "price": 4999,
  "compareAtPrice": 5999,
  "discount": 10,
  "images": ["url1", "url2"],
  "stockQuantity": 15,
  "colors": ["Red", "Blue"],
  "sizes": ["S", "M", "L"],
  "featured": true
}
```

**Response:**

```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {...product}
}
```

### Update Product

```http
PUT /api/products/:id
```

**Request Body:** (partial update supported)

```json
{
  "price": 4799,
  "stockQuantity": 20,
  "discount": 15
}
```

**Response:**

```json
{
  "success": true,
  "message": "Product updated successfully",
  "data": {...updated product}
}
```

### Delete Product

```http
DELETE /api/products/:id
```

**Response:**

```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

### Get Product Statistics

```http
GET /api/products/stats
```

**Response:**

```json
{
  "success": true,
  "data": {
    "totalProducts": 45,
    "activeProducts": 40,
    "inStockProducts": 38,
    "lowStockProducts": 5,
    "outOfStockProducts": 2,
    "totalCategories": 4,
    "totalValue": 199500
  }
}
```

### Get Low Stock Products

```http
GET /api/products/low-stock
```

**Response:**

```json
{
  "success": true,
  "data": [...products with low stock],
  "count": 5
}
```

### Search Products

```http
GET /api/products/search?q=chaniya
```

**Query Parameters:**

- `q` (string, required) - Search query
- `category`, `sortBy`, `page`, `limit` - Same as Get All Products

**Response:**

```json
{
  "success": true,
  "query": "chaniya",
  "data": [...matching products],
  "pagination": {...}
}
```

---

## Categories API

### Get All Categories

```http
GET /api/categories
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "cat_123",
      "name": "Chaniya Choli",
      "slug": "chaniya-choli",
      "description": "Traditional Gujarati attire",
      "image": "url",
      "order": 1,
      "status": "active",
      "productCount": 15
    }
  ],
  "count": 4
}
```

### Create Category

```http
POST /api/categories
```

**Request Body:**

```json
{
  "name": "Chaniya Choli",
  "description": "Traditional Gujarati attire",
  "image": "url",
  "order": 1
}
```

### Update Category

```http
PUT /api/categories/:id
```

### Delete Category

```http
DELETE /api/categories/:id
```

---

## Inventory API

### Get All Inventory

```http
GET /api/inventory
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "inv_123",
      "productId": "prod_123",
      "sku": "CCC-123456-ABC",
      "quantity": 15,
      "reserved": 2,
      "available": 13,
      "location": "main-warehouse",
      "lastRestocked": "2025-01-15T10:00:00.000Z"
    }
  ],
  "count": 45
}
```

### Get Product Inventory

```http
GET /api/inventory/:productId
```

### Add Stock

```http
POST /api/inventory/:productId/add
```

**Request Body:**

```json
{
  "quantity": 10,
  "reason": "restock",
  "reference": "PO-12345"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Added 10 units to inventory",
  "data": {
    "inventory": {...updated inventory},
    "movement": {
      "id": "123",
      "type": "in",
      "quantity": 10,
      "reason": "restock",
      "timestamp": "2025-01-15T10:00:00.000Z"
    }
  }
}
```

### Remove Stock

```http
POST /api/inventory/:productId/remove
```

**Request Body:**

```json
{
  "quantity": 2,
  "reason": "sale",
  "reference": "ORDER-12345"
}
```

### Reserve Stock

```http
POST /api/inventory/:productId/reserve
```

**Request Body:**

```json
{
  "quantity": 1,
  "reference": "CART-12345"
}
```

### Release Reserved Stock

```http
POST /api/inventory/:productId/release
```

**Request Body:**

```json
{
  "quantity": 1,
  "reference": "CART-12345"
}
```

---

## Error Responses

All endpoints return consistent error format:

```json
{
  "success": false,
  "error": "Error message describing what went wrong"
}
```

**Common HTTP Status Codes:**

- `200 OK` - Success
- `201 Created` - Resource created
- `400 Bad Request` - Invalid input
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Data Models

### Product Model

```javascript
{
  id: string,              // Unique identifier
  sku: string,             // Stock Keeping Unit
  name: string,            // Product name
  description: string,     // Full description
  shortDescription: string,
  category: string,        // Category name
  subcategory: string,

  // Pricing
  price: number,           // Base price
  compareAtPrice: number,  // Original price (for discounts)
  currency: string,        // Default: "INR"
  discount: number,        // Percentage (0-100)

  // Images
  images: string[],        // Array of image URLs
  thumbnail: string,       // Main image URL

  // Inventory
  stockQuantity: number,
  lowStockThreshold: number,
  trackInventory: boolean,
  allowBackorder: boolean,

  // Attributes
  colors: string[],
  sizes: string[],
  fabrics: string[],
  customizable: boolean,

  // SEO
  tags: string[],
  metaTitle: string,
  metaDescription: string,

  // Status
  status: string,          // active, draft, archived
  featured: boolean,
  bestseller: boolean,
  newArrival: boolean,

  // Timestamps
  createdAt: string,       // ISO 8601 format
  updatedAt: string,

  // Additional
  weight: number,          // in kg
  dimensions: object,      // {length, width, height} in cm
  vendor: string
}
```

---

## Future Enhancements

1. **Authentication & Authorization**
   - JWT token-based auth
   - Role-based access control (admin, manager, staff)

2. **Database Integration**
   - MongoDB for flexible schema
   - PostgreSQL for relational data
   - Redis for caching

3. **File Upload**
   - Image upload API with validation
   - AWS S3 or Cloudinary integration
   - Image optimization and CDN

4. **Advanced Features**
   - Bulk operations (import/export CSV)
   - Product variants management
   - Advanced search with Elasticsearch
   - Real-time inventory sync
   - Webhook notifications
   - API rate limiting

---

## Tech Stack Recommendations

### Database Options

**MongoDB (Recommended for flexibility):**

```bash
npm install mongodb mongoose
```

- Flexible schema for product attributes
- Easy to scale horizontally
- Good for varied product types

**PostgreSQL (Recommended for reliability):**

```bash
npm install pg pg-hstore sequelize
```

- ACID compliance
- Strong data integrity
- Better for complex queries

### Cloud Storage

**AWS S3:**

```bash
npm install aws-sdk multer-s3
```

**Cloudinary:**

```bash
npm install cloudinary
```

### Additional Tools

- **Redis** - Caching and session management
- **Elasticsearch** - Advanced search
- **Bull** - Job queue for async tasks
- **Winston** - Logging
- **Joi** - Validation

---

## Development Setup

1. Install dependencies:

```bash
cd backend
npm install
```

2. Create .env file:

```bash
cp .env.example .env
```

3. Start server:

```bash
npm run dev  # Development with nodemon
npm start    # Production
```

4. Test health endpoint:

```bash
curl http://localhost:3001/health
```

---

## Testing

Example cURL commands:

**Get all products:**

```bash
curl http://localhost:3001/api/products
```

**Create product:**

```bash
curl -X POST http://localhost:3001/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Product","category":"Chaniya Choli","price":4999,"stockQuantity":10}'
```

**Search products:**

```bash
curl "http://localhost:3001/api/products/search?q=chaniya&sortBy=price-asc"
```

---

## Support

For issues or questions, please create an issue on GitHub or contact the development team.
