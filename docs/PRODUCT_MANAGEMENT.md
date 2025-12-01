# Product Management Guide

**Last Updated**: December 1, 2025  
**For**: KalaKruti Anand E-Commerce Platform

## Overview

This guide explains how to add, edit, and manage products in the KalaKruti Anand catalog. Products are stored in `data/products.json` and automatically loaded by the application.

## Product Data Structure

### Complete Product Schema

```json
{
  "id": "cc-001", // Required: Unique identifier (format: cc-XXX)
  "name": "Royal Silk Chaniya Choli", // Required: Product display name
  "category": "chaniya-choli", // Required: Category slug
  "fabric": "Silk", // Required: Fabric type
  "pattern": "Embroidered", // Required: Pattern/design type
  "price": 450, // Required: Base price (USD)
  "originalPrice": 500, // Optional: Original price (for sale display)
  "colors": ["#DC143C", "#FFD700"], // Required: Available colors (hex codes)
  "description": "Luxurious silk...", // Required: Product description
  "featured": true, // Required: Show on homepage?
  "inStock": true, // Required: Available for purchase?
  "sizes": ["XS", "S", "M", "L"], // Required: Available sizes
  "rating": 4.8, // Optional: Average rating (0-5)
  "reviews": 24, // Optional: Number of reviews
  "images": [
    // Required: Product images (min 1)
    "/assets/images/products/cc-001-1.jpg",
    "/assets/images/products/cc-001-2.jpg"
  ],

  // NEW FIELDS (Enhanced Schema)
  "requiresMeasurements": true, // Does this need custom measurements?
  "sizeChart": "standard", // Size chart type: "standard", "custom", "none"
  "customizable": true, // Can customer customize (color/fabric)?
  "sku": "KA-CC-001-SILK", // Stock keeping unit
  "weight": 800, // Weight in grams (for shipping)
  "dimensions": {
    // Product dimensions
    "length": 45,
    "width": 25,
    "height": 5
  },
  "materials": [
    // Detailed material list
    "Pure Silk",
    "Gold Thread",
    "Mirror Work"
  ],
  "careInstructions": "Dry clean only", // Care instructions
  "deliveryTime": "7-10 days", // Estimated delivery
  "madeToOrder": false, // Is it made after order?
  "stockQuantity": 15, // Available quantity
  "minQuantity": 1, // Minimum order quantity
  "maxQuantity": 5, // Maximum order quantity
  "tags": [
    // Search tags
    "navratri",
    "wedding",
    "traditional",
    "embroidered"
  ],
  "seo": {
    // SEO metadata
    "title": "Royal Silk Chaniya Choli - Traditional Gujarati Wear",
    "description": "Buy authentic Royal Silk Chaniya Choli...",
    "keywords": ["chaniya choli", "silk", "navratri", "gujarati dress"]
  }
}
```

## Product Categories

Available categories for the `category` field:

- `chaniya-choli` - Traditional Chaniya Choli sets
- `lehenga` - Lehenga collections
- `saree` - Saree collections
- `dupatta` - Dupatta/Stole
- `accessories` - Jewelry, bangles, accessories
- `kids` - Kids wear
- `mens` - Mens traditional wear

## Adding New Products

### Step 1: Prepare Product Information

Gather all required information:

- [ ] Product name and description
- [ ] High-quality images (at least 1, recommended 3-5)
- [ ] Price and original price (if on sale)
- [ ] Available sizes
- [ ] Available colors (hex codes)
- [ ] Fabric and pattern details
- [ ] Stock status
- [ ] Whether measurements are needed

### Step 2: Add Images

1. Place product images in: `/assets/images/products/`
2. Naming convention: `{product-id}-{number}.jpg`
   - Example: `cc-007-1.jpg`, `cc-007-2.jpg`, `cc-007-3.jpg`
3. Recommended image specs:
   - Format: JPEG or WebP
   - Size: 800x1200px (portrait)
   - Quality: 80-90%
   - File size: < 500KB per image

### Step 3: Generate Product ID

Use the next available ID in sequence:

- Format: `cc-XXX` (where XXX is a 3-digit number)
- Check existing products for the last ID
- Example: If last is `cc-006`, use `cc-007`

### Step 4: Add to products.json

Open `data/products.json` and add your product to the `products` array:

```json
{
  "products": [
    // ... existing products ...
    {
      "id": "cc-007",
      "name": "Silk Fusion Chaniya",
      "category": "chaniya-choli",
      "fabric": "Silk Blend",
      "pattern": "Digital Print",
      "price": 350,
      "originalPrice": 400,
      "colors": ["#FF69B4", "#9370DB"],
      "description": "Modern digital print on silk blend fabric. Perfect for contemporary celebrations.",
      "featured": false,
      "inStock": true,
      "sizes": ["S", "M", "L", "XL"],
      "rating": 0,
      "reviews": 0,
      "images": ["/assets/images/products/cc-007-1.jpg", "/assets/images/products/cc-007-2.jpg"],
      "requiresMeasurements": true,
      "sizeChart": "standard",
      "customizable": false,
      "sku": "KA-CC-007-SILK",
      "weight": 750,
      "stockQuantity": 10,
      "deliveryTime": "5-7 days",
      "madeToOrder": false,
      "tags": ["modern", "digital-print", "silk", "party-wear"]
    }
  ]
}
```

## Products Requiring Measurements

Some products need custom measurements when added to cart.

### Marking Products for Measurements

Set `requiresMeasurements: true` for products that need custom fitting:

```json
{
  "id": "cc-007",
  "requiresMeasurements": true, // This will prompt measurement form
  "sizeChart": "standard" // Which size chart to show
}
```

### When Measurements Are Needed

**Always Required**:

- Custom-made chaniya cholis
- Tailored lehengas
- Made-to-order products

**Optional**:

- Ready-made products (customers can provide for alterations)
- Standard-size products

### Measurement Collection

When `requiresMeasurements: true`, the cart will automatically prompt for:

**Standard Measurements**:

- Bust (inches)
- Waist (inches)
- Hip (inches)
- Shoulder width (inches)
- Blouse length (inches)
- Skirt length (inches)
- Sleeve length (inches)

**Additional Measurements** (optional):

- Armhole (inches)
- Neck circumference (inches)
- Custom notes

These measurements are collected via the existing measurement form in `js/modules/customizer.js`.

## Size Availability

### Setting Available Sizes

Use the `sizes` array to specify available sizes:

```json
{
  "sizes": ["XS", "S", "M", "L", "XL", "XXL"]
}
```

**Standard Size Options**:

- `XS` - Extra Small
- `S` - Small
- `M` - Medium
- `L` - Large
- `XL` - Extra Large
- `XXL` - Double Extra Large
- `Free Size` - One size fits all

### Size-Specific Stock

To track stock by size (future enhancement), use:

```json
{
  "sizes": ["S", "M", "L"],
  "sizeStock": {
    "S": 5,
    "M": 10,
    "L": 3
  }
}
```

## Pricing

### Setting Prices

```json
{
  "price": 450, // Current selling price
  "originalPrice": 500 // Original price (optional, for sale display)
}
```

**Price Display Logic**:

- If `originalPrice` exists and > `price`: Shows as sale with strikethrough
- If only `price`: Shows regular price
- Discount percentage calculated automatically: `((originalPrice - price) / originalPrice * 100)`

### Sale Products

To mark product on sale:

```json
{
  "price": 320,
  "originalPrice": 400,
  "tags": ["sale", "discount"]
}
```

## Stock Management

### Basic Stock Tracking

```json
{
  "inStock": true, // Available for purchase
  "stockQuantity": 15 // Number of units available
}
```

### Out of Stock

```json
{
  "inStock": false,
  "stockQuantity": 0
}
```

### Low Stock Warning

Products with `stockQuantity < 5` can show "Only X left!" warning.

### Pre-Order Products

```json
{
  "inStock": true,
  "madeToOrder": true,
  "deliveryTime": "15-20 days",
  "stockQuantity": 0
}
```

## Customization Options

### Customizable Products

For products that allow color/fabric customization:

```json
{
  "customizable": true,
  "colors": ["#DC143C", "#FFD700", "#800080"], // Available color options
  "fabricOptions": ["Silk", "Cotton", "Georgette"], // Fabric choices
  "customizationNote": "Select your preferred color and fabric during checkout"
}
```

### Non-Customizable

```json
{
  "customizable": false
}
```

## Product Images

### Image Requirements

**Minimum**: 1 image (front view)
**Recommended**: 3-5 images

**Image Types**:

1. Front view
2. Back view
3. Side view
4. Detail shot (embroidery/work)
5. Model wearing (optional)

### Adding Images

```json
{
  "images": [
    "/assets/images/products/cc-007-1.jpg", // Front
    "/assets/images/products/cc-007-2.jpg", // Back
    "/assets/images/products/cc-007-3.jpg", // Side
    "/assets/images/products/cc-007-4.jpg" // Detail
  ]
}
```

### Image Optimization Tips

1. **Resolution**: 800x1200px or 1000x1500px
2. **Aspect Ratio**: 2:3 (portrait)
3. **Format**: JPEG (80-90% quality) or WebP
4. **Background**: White or neutral
5. **Lighting**: Natural, even lighting
6. **File Size**: < 500KB per image

## Product Descriptions

### Writing Effective Descriptions

**Structure**:

1. **Hook** (1 line): Eye-catching statement
2. **Features** (2-3 lines): Fabric, work, design
3. **Occasions** (1 line): When to wear
4. **Care** (optional): How to maintain

**Example**:

```json
{
  "description": "Experience royal elegance with this exquisite silk chaniya choli featuring intricate zari embroidery. Crafted from premium silk with traditional mirror work and gold threadwork. Perfect for Navratri celebrations, weddings, and festive occasions. Comes with matching dupatta. Dry clean only."
}
```

### Description Best Practices

✅ **Do**:

- Use descriptive language
- Mention key features (fabric, work, embellishments)
- Include occasions/events
- Keep it concise (2-4 sentences)

❌ **Don't**:

- Use all caps
- Make false claims
- Copy from other sites
- Include pricing (it's separate)

## Featured Products

Featured products appear on the homepage.

### Setting Featured Status

```json
{
  "featured": true // Shows on homepage
}
```

**Guidelines**:

- Limit to 4-6 featured products
- Rotate featured products monthly
- Feature best-sellers or new arrivals
- Ensure featured products are in stock

## SEO & Searchability

### Adding Search Tags

```json
{
  "tags": ["navratri", "wedding", "traditional", "embroidered", "silk", "red"]
}
```

### SEO Metadata (Optional)

```json
{
  "seo": {
    "title": "Royal Silk Chaniya Choli - Traditional Gujarati Navratri Dress",
    "description": "Buy authentic Royal Silk Chaniya Choli with intricate embroidery. Perfect for Navratri, weddings, and festive occasions. Free shipping on orders over $100.",
    "keywords": [
      "chaniya choli",
      "navratri dress",
      "silk lehenga",
      "gujarati dress",
      "traditional wear"
    ]
  }
}
```

## Complete Product Example

Here's a fully configured product with all optional fields:

```json
{
  "id": "cc-008",
  "name": "Bridal Luxury Lehenga",
  "category": "lehenga",
  "fabric": "Silk & Velvet",
  "pattern": "Heavy Embroidery",
  "price": 1200,
  "originalPrice": 1500,
  "colors": ["#DC143C", "#FFD700"],
  "description": "Exquisite bridal lehenga with heavy zardozi embroidery on premium silk and velvet. Features intricate mirror work, stone embellishments, and traditional motifs. Perfect for wedding ceremonies and grand celebrations. Includes matching dupatta and blouse.",
  "featured": true,
  "inStock": true,
  "sizes": ["S", "M", "L", "XL"],
  "rating": 5.0,
  "reviews": 12,
  "images": [
    "/assets/images/products/cc-008-1.jpg",
    "/assets/images/products/cc-008-2.jpg",
    "/assets/images/products/cc-008-3.jpg",
    "/assets/images/products/cc-008-4.jpg",
    "/assets/images/products/cc-008-5.jpg"
  ],
  "requiresMeasurements": true,
  "sizeChart": "custom",
  "customizable": true,
  "sku": "KA-LE-008-BRIDAL",
  "weight": 2500,
  "dimensions": {
    "length": 50,
    "width": 35,
    "height": 10
  },
  "materials": ["Pure Silk", "Velvet", "Zardozi Work", "Mirror Work", "Stone Embellishments"],
  "careInstructions": "Dry clean only. Store in a cool, dry place. Avoid direct sunlight.",
  "deliveryTime": "20-25 days",
  "madeToOrder": true,
  "stockQuantity": 0,
  "minQuantity": 1,
  "maxQuantity": 1,
  "fabricOptions": ["Silk & Velvet", "Pure Silk", "Georgette"],
  "tags": ["bridal", "wedding", "lehenga", "luxury", "embroidered", "custom", "made-to-order"],
  "seo": {
    "title": "Bridal Luxury Lehenga - Heavy Embroidery Wedding Dress",
    "description": "Stunning bridal lehenga with zardozi embroidery, mirror work, and stone embellishments. Custom-made to your measurements. Perfect for Indian weddings.",
    "keywords": [
      "bridal lehenga",
      "wedding lehenga",
      "heavy embroidery",
      "luxury lehenga",
      "custom bridal wear"
    ]
  }
}
```

## Quick Add Template

Copy this template to add new products quickly:

```json
{
  "id": "cc-XXX",
  "name": "",
  "category": "chaniya-choli",
  "fabric": "",
  "pattern": "",
  "price": 0,
  "colors": [],
  "description": "",
  "featured": false,
  "inStock": true,
  "sizes": ["S", "M", "L", "XL"],
  "rating": 0,
  "reviews": 0,
  "images": ["/assets/images/products/cc-XXX-1.jpg"],
  "requiresMeasurements": false,
  "sizeChart": "standard",
  "customizable": false,
  "sku": "KA-CC-XXX",
  "weight": 800,
  "stockQuantity": 10,
  "deliveryTime": "7-10 days",
  "madeToOrder": false,
  "tags": []
}
```

## Testing Your Products

After adding products:

1. **Validate JSON**: Use a JSON validator to check syntax
2. **Check Images**: Ensure all image paths exist
3. **Test Locally**: Run `python -m http.server 8000` and check products page
4. **Test Cart**: Add product to cart and verify behavior
5. **Test Measurements**: If `requiresMeasurements: true`, test measurement form
6. **Test Checkout**: Complete a test purchase

## Bulk Product Import (Future)

For adding many products at once, you can:

1. **CSV Import**: Create CSV with product data
2. **Image Bulk Upload**: Upload multiple images at once
3. **Admin Panel**: Use admin interface (when built)

## Common Issues

### Images Not Showing

- Check file path: `/assets/images/products/cc-XXX-X.jpg`
- Verify image file exists
- Check file extension matches (case-sensitive)

### Product Not Appearing

- Check `inStock: true`
- Validate JSON syntax (no trailing commas)
- Check product is in `products` array

### Measurements Not Prompting

- Ensure `requiresMeasurements: true`
- Check customizer module is initialized
- Verify measurement form exists in HTML

### Price Not Displaying Correctly

- Use numbers, not strings: `450` not `"450"`
- Ensure no currency symbols in price field
- Check `originalPrice` > `price` for sale display

## Best Practices Summary

✅ **Always Include**:

- Unique ID
- Clear product name
- At least 1 high-quality image
- Accurate price
- Available sizes
- In-stock status
- Descriptive text

✅ **For Better UX**:

- 3-5 product images
- Detailed description
- Care instructions
- Delivery time estimate
- Set `requiresMeasurements` appropriately

✅ **For Better Sales**:

- High-quality photography
- Competitive pricing
- Clear size information
- Feature best products
- Add search tags
- Include SEO metadata

---

Need help? Contact: dev@kalakrutianand.com
