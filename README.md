# KalaKruti Anand - Chaniya Choli E-Commerce Platform

> Traditional Indian fashion e-commerce platform serving NRIs worldwide with home delivery and local pickup in Anand, Gujarat.

## 🌟 Features

- **Product Catalog**: Browse exquisite chaniya choli collections with filtering by fabric, pattern, and price
- **Custom Designer Tool**: 5-step customization process (Fabric → Color → Pattern → Style → Measurements)
- **Navratri Color Guide**: Traditional 9-day Navratri color meanings and recommendations
- **Appointment Booking**: Schedule store visits or virtual consultations
- **Shopping Cart**: Full cart management with persistent storage
- **Secure Checkout**: Multiple payment options (Cards, Zelle, PayPal, Razorpay)
- **User Accounts**: Profile management, order history, and saved measurements
- **Customer Testimonials**: Verified reviews from satisfied customers
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Dark/Light Mode**: Automatic theme switching based on user preference

## 🚀 Quick Start

### Run the Application

```bash
# Navigate to frontend directory
cd frontend

# Using Python 3
python -m http.server 8000

# Using Node.js
npx http-server -p 8000

# Using PHP
php -S localhost:8000
```

Visit `http://localhost:8000`

**For detailed setup**: See **[QUICKSTART.md](QUICKSTART.md)**

### Project Structure

```
KalaKrutiAnand/
├── frontend/              # Frontend application
│   ├── index.html         # Main HTML file
│   ├── admin-login.html   # Admin login page
│   ├── admin.html         # Admin dashboard
│   ├── css/
│   │   ├── style.css      # Main stylesheet
│   │   └── admin.css      # Admin panel styles
│   ├── js/
│   │   ├── app.js         # Main entry point
│   │   ├── modules/       # Feature modules (10 modules)
│   │   ├── utils/         # Utility functions (7 utilities)
│   │   └── admin/         # Admin panel modules
│   ├── data/              # JSON data files
│   ├── config/            # Configuration files
│   └── assets/            # Images, icons, fonts
├── backend/               # Backend API (planned)
│   └── README.md          # Backend development plan
├── docs/                  # Documentation
├── .github/               # GitHub workflows and templates
├── LICENSE                # MIT License
└── README.md              # This file
```

## 📚 Documentation

- **[Structure Guide](docs/STRUCTURE.md)** - Project architecture and organization
- **[API Documentation](docs/API.md)** - Data structures and future API endpoints
- **[Development Guide](docs/DEVELOPMENT.md)** - Setup and coding guidelines
- **[Deployment Guide](docs/DEPLOYMENT.md)** - Hosting and production setup

## 🛠️ Technology Stack

- **Frontend**: Vanilla JavaScript (ES6+ Modules)
- **Styling**: CSS3 with Custom Properties
- **Data**: JSON static files (ready for backend integration)
- **Architecture**: Modular component-based design

## 📦 Modules

### Core Modules

- `navigation.js` - Section navigation and routing
- `cart.js` - Shopping cart operations
- `products.js` - Product catalog and filtering
- `customizer.js` - 5-step custom design tool
- `checkout.js` - Payment and order processing

### Feature Modules

- `appointments.js` - Consultation booking system
- `account.js` - User authentication and profiles
- `testimonials.js` - Customer reviews display
- `navratri.js` - Cultural color guide
- `contact.js` - Contact form handling

### Utilities

- `api.js` - Data fetching and API calls
- `storage.js` - localStorage wrapper
- `validation.js` - Form validation
- `formatter.js` - Data formatting
- `notify.js` - Toast notifications
- `dom.js` - DOM manipulation helpers

## 🎨 Design System

The project uses a comprehensive design system with:

- CSS Custom Properties for theming
- Consistent spacing scale
- Typography hierarchy
- Color palette (Gold, White, Red, Black theme)
- Responsive breakpoints
- Dark mode support

## 🔧 Current Status

### ✅ Completed

- [x] Complete UI/UX design and HTML structure
- [x] Comprehensive CSS styling with design system
- [x] Modular JavaScript architecture (skeleton)
- [x] Main app.js implementation (connects all modules) ✨ NEW
- [x] Data structures for products, testimonials, colors
- [x] Utility functions and helpers
- [x] Configuration files
- [x] Complete documentation

### 🚧 In Progress

- [ ] Module function implementation (TODOs in each module)
- [ ] Product images and assets
- [ ] Backend API integration
- [ ] Payment gateway setup

### 📋 To Do

- [ ] Implement all module functions (currently TODOs)
- [ ] Add real product photography
- [ ] Set up payment processing
- [ ] Email notification system
- [ ] User authentication backend
- [ ] Order management system
- [ ] Deployment to production

## 💳 Payment Support

Configured for multiple payment gateways:

- **Stripe**: International cards, Apple Pay, Google Pay
- **Razorpay**: Indian payment methods (UPI, Net Banking, Cards)
- **PayPal**: Global coverage
- **Zelle**: US domestic payments

## 🌍 International Shipping

Supports shipping to:

- North America (USA, Canada)
- Europe (UK, EU countries)
- Asia-Pacific (Australia, Singapore, etc.)
- Middle East (UAE, Saudi Arabia, etc.)
- **Local Pickup**: Anand, Gujarat, India

## 🔐 Security Features

- Environment variable management
- Secure payment processing
- Form validation
- XSS protection
- CORS configuration
- Rate limiting (planned)

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Contact

**KalaKruti Anand**

- Email: info@kalakrutianand.com
- Phone: +91 98765 43210
- Address: Anand, Gujarat, India
- Website: Coming Soon

## 🙏 Acknowledgments

- Traditional Gujarati craftsmanship
- Cultural heritage of Navratri
- NRI community support

---

**Built with ❤️ for preserving and sharing traditional Indian fashion globally**
