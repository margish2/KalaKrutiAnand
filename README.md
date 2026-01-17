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
- **🌍 Multi-Language Support**: 7 languages (English, Hindi, Gujarati, Spanish, French, German, Arabic) with RTL support
- **💱 Multi-Currency Support**: 7 currencies (USD, EUR, GBP, INR, AED, CAD, AUD) with automatic conversion
- **🌐 Localization**: Locale-aware date, time, and number formatting for global audiences
- **💬 Real-Time Chat**: WebSocket-powered live chat support with Socket.IO

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18.x or higher
- **npm** 9.x or higher
- **Python** 3.x (for simple HTTP server)
- **Git** 2.x or higher
- **Docker** (optional, for containerized development)

### Option 1: Traditional Setup

#### 1. Clone and Install

```bash
# Clone the repository
git clone https://github.com/margish2/KalaKrutiAnand.git
cd KalaKrutiAnand

# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

#### 2. Start Development Servers

**Terminal 1 - Frontend:**

```bash
npm run dev
# Frontend runs on http://localhost:3000
```

**Terminal 2 - Backend:**

```bash
cd backend
npm run dev
# Backend API runs on http://localhost:3001
```

#### 3. Verify Setup

- Visit http://localhost:3000 in your browser
- Check API health: http://localhost:3001/health

### Option 2: Docker Setup (Recommended)

```bash
# Clone the repository
git clone https://github.com/margish2/KalaKrutiAnand.git
cd KalaKrutiAnand

# Start all services with Docker Compose
docker-compose up

# Frontend: http://localhost:3000
# Backend: http://localhost:3001
```

Stop services:

```bash
docker-compose down
```

### Option 3: Simple Frontend-Only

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

## � Testing & Development

### Running Tests

```bash
# Run frontend tests (Vitest)
npm test

# Run frontend tests with UI
npm run test:ui

# Run frontend tests with coverage
npm run test:coverage

# Run backend tests (Jest)
npm run test:backend

# Run all tests (frontend + backend)
npm run test:all
```

### Code Quality

```bash
# Lint JavaScript files
npm run lint

# Fix linting issues automatically
npm run lint:fix

# Format code with Prettier
npm run format

# Check formatting
npm run check:format

# Run all checks (lint + format)
npm run check

# Full validation (checks + build + tests)
npm run validate
```

### Git Hooks (Automated)

The project uses **Husky** and **lint-staged** for automated code quality:

- **Pre-commit**: Automatically runs ESLint and Prettier on staged files
- **Commit-msg**: Validates commit messages follow [Conventional Commits](https://www.conventionalcommits.org/)

**Commit Message Format:**

```bash
<type>(<scope>): <subject>

# Examples:
git commit -m "feat(cart): add quantity increment buttons"
git commit -m "fix(orders): correct email validation"
git commit -m "docs(api): update endpoint documentation"
```

**Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`

### Coverage Reports

After running tests with coverage:

```bash
# Frontend coverage
open coverage/index.html

# Backend coverage
open backend/coverage/index.html
```

**Coverage Thresholds:** 70% for lines, functions, branches, and statements

### Development Workflow

1. **Create a Branch**

   ```bash
   git checkout -b feat/your-feature-name
   ```

2. **Make Changes**
   - Write code following the style guide
   - Add tests for new functionality
   - Update documentation

3. **Test Locally**

   ```bash
   npm run validate  # Runs all checks + tests
   ```

4. **Commit**

   ```bash
   git add .
   git commit -m "feat: your feature description"
   # Pre-commit hooks run automatically
   ```

5. **Push and Create PR**
   ```bash
   git push origin feat/your-feature-name
   ```

### Continuous Integration

GitHub Actions runs on every push and PR:

- ✅ **Linting** (ESLint)
- ✅ **Formatting** (Prettier)
- ✅ **Frontend Tests** (Vitest)
- ✅ **Backend Tests** (Jest)
- ✅ **Code Coverage** (Codecov)
- ✅ **Build Check** (Vite)

All checks must pass before merging.

### Docker Development

```bash
# Build and start containers
docker-compose up --build

# Run in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Stop containers
docker-compose down

# Clean up (remove volumes)
docker-compose down -v
```

## 🌍 Localization & Multi-Currency

KalaKrutiAnand supports 7 languages and 7 currencies for a global shopping experience.

### Supported Languages

- **English** (en) - Default
- **हिन्दी** (hi) - Hindi
- **ગુજરાતી** (gu) - Gujarati
- **Español** (es) - Spanish
- **Français** (fr) - French
- **Deutsch** (de) - German
- **العربية** (ar) - Arabic (with RTL support)

### Supported Currencies

- **USD** - US Dollar ($)
- **EUR** - Euro (€)
- **GBP** - British Pound (£)
- **INR** - Indian Rupee (₹)
- **AED** - UAE Dirham (د.إ)
- **CAD** - Canadian Dollar (CA$)
- **AUD** - Australian Dollar (A$)

### Using Localization

Language and currency preferences are saved in your browser and persist across sessions.

**Change Language/Currency:**

- Use the dropdowns in the navigation bar
- Your selection is automatically saved

**For Developers:**

```javascript
// Change language
await window.i18n.setLanguage('hi');

// Change currency
window.i18n.setCurrency('INR');

// Format prices
const price = window.i18n.formatPrice(299.99);

// Translate text
const text = window.i18n.t('cart.title');
```

See [docs/LOCALIZATION.md](docs/LOCALIZATION.md) for complete developer guide.

## �🤝 Contributing

We welcome contributions! Please see our [CONTRIBUTING.md](CONTRIBUTING.md) guide for details on:

- Code of conduct
- Development setup
- Coding standards
- Testing requirements
- Commit guidelines
- Pull request process

**Quick Contribution Steps:**

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/AmazingFeature`)
3. Make your changes with tests
4. Run `npm run validate` to ensure quality
5. Commit with conventional commits (`git commit -m 'feat: add amazing feature'`)
6. Push to your fork (`git push origin feat/AmazingFeature`)
7. Open a Pull Request

**First-time contributors:** Look for issues labeled `good first issue`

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
