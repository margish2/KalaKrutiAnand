# KalaKruti Anand - Project Structure

## Directory Organization

```
KalaKrutiAnand/
├── assets/                    # Static assets
│   ├── images/               # Image files
│   │   ├── products/        # Product images
│   │   ├── patterns/        # Pattern samples
│   │   └── icons/           # Icon files
│   └── fonts/               # Custom fonts (if any)
│
├── css/                      # Stylesheets
│   └── style.css            # Main stylesheet (2160 lines)
│
├── js/                       # JavaScript files
│   ├── modules/             # Feature modules
│   │   ├── navigation.js    # Navigation system
│   │   ├── cart.js          # Shopping cart
│   │   ├── products.js      # Product catalog
│   │   ├── customizer.js    # Custom design tool
│   │   ├── appointments.js  # Booking system
│   │   ├── checkout.js      # Checkout process
│   │   ├── account.js       # User accounts
│   │   ├── testimonials.js  # Customer reviews
│   │   ├── navratri.js      # Navratri colors
│   │   └── contact.js       # Contact form
│   │
│   ├── utils/               # Utility functions
│   │   ├── api.js           # API calls
│   │   ├── storage.js       # LocalStorage wrapper
│   │   ├── validation.js    # Form validation
│   │   ├── formatter.js     # Data formatting
│   │   ├── notify.js        # Notifications
│   │   ├── dom.js           # DOM helpers
│   │   └── constants.js     # App constants
│   │
│   └── app.js               # Main application entry (TO BE CREATED)
│
├── data/                     # Static data files
│   ├── products.json        # Product catalog
│   ├── navratri-colors.json # Navratri color data
│   ├── testimonials.json    # Customer testimonials
│   ├── appointments.json    # Appointment settings
│   └── measurements.json    # Measurement definitions
│
├── config/                   # Configuration files
│   ├── site.json            # Site configuration
│   └── payment.json         # Payment gateway config
│
├── docs/                     # Documentation
│   ├── API.md               # API documentation
│   ├── DEPLOYMENT.md        # Deployment guide
│   └── STRUCTURE.md         # This file
│
├── index.html               # Main HTML file (root - entry point)
├── README.md                # Project overview
└── .env.example             # Environment variables template
```

## Module Descriptions

### Navigation Module (`navigation.js`)

Handles section switching and browser navigation state.

### Cart Module (`cart.js`)

Manages shopping cart operations, localStorage persistence, and calculations.

### Products Module (`products.js`)

Loads, filters, and displays product catalog.

### Customizer Module (`customizer.js`)

5-step custom design tool for creating personalized chaniya choli.

### Appointments Module (`appointments.js`)

Booking system for store visits and virtual consultations.

### Checkout Module (`checkout.js`)

Handles payment processing and order submission.

### Account Module (`account.js`)

User authentication, profile management, and order history.

### Testimonials Module (`testimonials.js`)

Displays customer reviews and ratings.

### Navratri Module (`navratri.js`)

Shows Navratri color guide and integrates with customizer.

### Contact Module (`contact.js`)

Contact form submission and validation.

## Utility Functions

### API (`api.js`)

- Fetch JSON data from static files
- POST to backend APIs (when implemented)
- Centralized error handling

### Storage (`storage.js`)

- LocalStorage wrapper with error handling
- JSON serialization/deserialization

### Validation (`validation.js`)

- Email, phone, ZIP code validation
- Password strength checking
- Credit card validation (Luhn algorithm)

### Formatter (`formatter.js`)

- Currency formatting
- Date/time formatting
- Phone number formatting
- Text truncation

### Notify (`notify.js`)

- Toast notifications
- Success/error messages
- Confirmation dialogs

### DOM (`dom.js`)

- jQuery-like selectors
- Event delegation
- Element creation helpers
- Form data extraction

## Data Structure

### Products

```json
{
  "id": "cc-001",
  "name": "Product Name",
  "fabric": "Silk",
  "pattern": "Embroidered",
  "price": 450,
  "colors": ["#DC143C", "#FFD700"],
  "featured": true,
  "inStock": true
}
```

### Cart Items

```json
{
  "id": "cart-item-id",
  "productId": "cc-001",
  "name": "Product Name",
  "price": 450,
  "quantity": 1,
  "customization": {}
}
```

## Configuration

### Site Config (`config/site.json`)

- Business information
- Shipping settings
- Tax rates
- Feature flags
- Social media links

### Payment Config (`config/payment.json`)

- Payment gateway credentials
- Supported currencies
- Payment methods

## Next Steps

1. Create main `app.js` file to tie all modules together
2. Implement backend API endpoints
3. Add product images
4. Set up payment gateway integration
5. Configure email service for notifications
6. Set up deployment pipeline
