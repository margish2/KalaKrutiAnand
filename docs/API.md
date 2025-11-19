# KalaKruti Anand - API Documentation

## Overview

This document describes the data structure and API endpoints for the KalaKruti Anand e-commerce platform.

## Static Data Endpoints

Currently, the application loads data from static JSON files. These will be replaced with dynamic API endpoints when the backend is implemented.

### Products API

#### Get All Products

```javascript
const data = await API.getProducts();
```

**Response:**

```json
{
  "products": [
    {
      "id": "cc-001",
      "name": "Royal Silk Chaniya Choli",
      "fabric": "Silk",
      "pattern": "Embroidered",
      "price": 450,
      "colors": ["#DC143C", "#FFD700"],
      "description": "Luxurious silk chaniya choli",
      "featured": true,
      "inStock": true,
      "sizes": ["XS", "S", "M", "L", "XL"],
      "rating": 4.8,
      "reviews": 24,
      "images": ["/assets/images/products/cc-001-1.jpg"]
    }
  ],
  "fabrics": [...],
  "patterns": [...]
}
```

### Navratri Colors API

#### Get Navratri Colors

```javascript
const data = await API.getNavratriColors();
```

**Response:**

```json
{
  "navratriColors": [
    {
      "day": "Day 1",
      "color": "#FFFF00",
      "colorName": "Yellow",
      "goddess": "Shailputri",
      "meaning": "Represents happiness and brightness",
      "hexCode": "#FFFF00"
    }
  ]
}
```

### Testimonials API

#### Get Testimonials

```javascript
const data = await API.getTestimonials();
```

**Response:**

```json
{
  "testimonials": [
    {
      "id": "test-001",
      "name": "Priya Sharma",
      "location": "New Jersey, USA",
      "rating": 5,
      "text": "Absolutely stunning!",
      "date": "2024-10-15",
      "productId": "cc-001",
      "verified": true
    }
  ]
}
```

### Appointments API

#### Get Appointment Settings

```javascript
const data = await API.getAppointments();
```

**Response:**

```json
{
  "appointmentSettings": {
    "storeName": "KalaKruti Anand Boutique",
    "operatingHours": {...},
    "slotDuration": 60
  },
  "bookedAppointments": [...],
  "timeSlots": ["10:00", "11:00", ...]
}
```

### Measurements API

#### Get Measurement Definitions

```javascript
const data = await API.getMeasurements();
```

**Response:**

```json
{
  "measurements": [
    {
      "name": "bust",
      "label": "Bust",
      "unit": "inches",
      "required": true,
      "min": 28,
      "max": 50,
      "helpText": "Measure around the fullest part"
    }
  ]
}
```

## Future Backend API Endpoints

When the backend is implemented, these endpoints should be created:

### Orders API

#### Create Order

```
POST /api/orders
```

**Request Body:**

```json
{
  "items": [...],
  "customer": {...},
  "shipping": {...},
  "payment": {...}
}
```

**Response:**

```json
{
  "success": true,
  "orderId": "ORD-1234567890",
  "message": "Order placed successfully"
}
```

#### Get Order

```
GET /api/orders/:orderId
```

**Response:**

```json
{
  "orderId": "ORD-1234567890",
  "status": "processing",
  "items": [...],
  "total": 450.00,
  "createdAt": "2024-11-11T10:00:00Z"
}
```

### Appointments API

#### Create Appointment

```
POST /api/appointments
```

**Request Body:**

```json
{
  "type": "store",
  "date": "2024-11-15",
  "time": "14:00",
  "customer": {...},
  "notes": "Custom measurements needed"
}
```

**Response:**

```json
{
  "success": true,
  "bookingId": "APT-1234567890",
  "confirmationSent": true
}
```

### Users API

#### Register User

```
POST /api/users/register
```

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "firstName": "Priya",
  "lastName": "Sharma"
}
```

#### Login User

```
POST /api/users/login
```

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:**

```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {...}
}
```

#### Get User Profile

```
GET /api/users/profile
Headers: Authorization: Bearer {token}
```

#### Update User Profile

```
PUT /api/users/profile
Headers: Authorization: Bearer {token}
```

### Contact API

#### Submit Contact Form

```
POST /api/contact
```

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "subject": "Product Inquiry",
  "message": "I would like to know..."
}
```

## Error Responses

All API endpoints should return consistent error responses:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid email address",
    "fields": ["email"]
  }
}
```

### Error Codes

- `VALIDATION_ERROR` - Input validation failed
- `AUTHENTICATION_ERROR` - Invalid or missing credentials
- `AUTHORIZATION_ERROR` - User not authorized for action
- `NOT_FOUND` - Resource not found
- `SERVER_ERROR` - Internal server error
- `PAYMENT_ERROR` - Payment processing failed

## Authentication

Future API endpoints will use JWT (JSON Web Tokens) for authentication:

```
Headers:
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Rate Limiting

API endpoints will be rate limited:

- 100 requests per 15 minutes per IP address
- 1000 requests per day per authenticated user

## Webhooks

Payment gateway webhooks should be configured:

### Stripe Webhook

```
POST /api/webhooks/stripe
```

### Razorpay Webhook

```
POST /api/webhooks/razorpay
```

## Testing

Use the following test credentials:

### Test Cards (Stripe)

- Success: 4242 4242 4242 4242
- Declined: 4000 0000 0000 0002
- Requires 3D Secure: 4000 0027 6000 3184

### Test UPI (Razorpay)

- Success: success@razorpay
- Failure: failure@razorpay
