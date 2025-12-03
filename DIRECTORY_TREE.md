# KalaKruti Anand - Repository Structure

## 📂 Complete Directory Tree

```
KalaKrutiAnand/
│
├── frontend/                    # 🎨 Frontend Application
│   ├── index.html              # Main storefront page
│   ├── admin-login.html        # Admin authentication
│   ├── admin.html              # Admin dashboard
│   ├── app.js                  # Main entry point
│   │
│   ├── css/                    # Stylesheets
│   │   ├── style.css           # Main styles (3217 lines)
│   │   └── admin.css           # Admin panel styles (1136 lines)
│   │
│   ├── js/                     # JavaScript Modules
│   │   ├── app.js              # Application entry
│   │   │
│   │   ├── modules/            # Feature modules
│   │   │   ├── account.js
│   │   │   ├── appointments.js
│   │   │   ├── cart.js
│   │   │   ├── checkout.js      # 590 lines
│   │   │   ├── contact.js
│   │   │   ├── customizer.js
│   │   │   ├── navigation.js
│   │   │   ├── navratri.js
│   │   │   ├── products.js
│   │   │   ├── shipping.js      # 484 lines (Issue #10)
│   │   │   └── testimonials.js
│   │   │
│   │   ├── admin/              # Admin modules
│   │   │   └── admin.js         # 1213 lines (Issues #8 & #10)
│   │   │
│   │   ├── services/           # External services
│   │   │   ├── email-service.js
│   │   │   ├── notification-service.js
│   │   │   └── sms-service.js
│   │   │
│   │   └── utils/              # Utility functions
│   │       ├── api.js
│   │       ├── auth.js
│   │       ├── constants.js
│   │       ├── dom.js
│   │       ├── formatter.js
│   │       ├── mobile-menu.js
│   │       ├── notify.js
│   │       ├── rate-limiter.js
│   │       ├── sanitizer.js
│   │       ├── security-config.js
│   │       ├── storage.js
│   │       └── validation.js
│   │
│   ├── data/                   # JSON Data Files
│   │   ├── products.json        # Product catalog
│   │   ├── testimonials.json    # Customer reviews
│   │   ├── navratri-colors.json # Navratri guide
│   │   ├── appointments.json    # Booking data
│   │   └── measurements.json    # Size templates
│   │
│   ├── config/                 # Configuration
│   │   ├── site.json            # Site settings
│   │   ├── payment.json         # Payment gateway config
│   │   └── .env.example         # Environment template
│   │
│   └── assets/                 # Static Assets
│       └── README.md            # Asset guidelines
│
├── backend/                     # 🚀 Backend API (Future)
│   ├── README.md               # Implementation plan (Issue #13)
│   └── .gitkeep                # Keep directory in git
│
├── docs/                        # 📚 Documentation
│   ├── STRUCTURE.md            # Architecture guide
│   ├── API.md                  # API documentation
│   ├── DEVELOPMENT.md          # Development guide
│   └── DEPLOYMENT.md           # Deployment guide
│
├── .github/                     # GitHub Configuration
│   └── workflows/              # CI/CD workflows
│
├── node_modules/                # Node.js dependencies
│
├── .env.example                 # Environment template (root)
├── .eslintignore                # ESLint ignore rules
├── .eslintrc.json               # ESLint configuration
├── .gitignore                   # Git ignore rules
├── .prettierrc                  # Prettier config
├── package.json                 # Node.js dependencies
├── package-lock.json            # Locked versions
│
├── LICENSE                      # 📄 MIT License ✨ NEW
├── README.md                    # Main documentation
├── QUICKSTART.md                # Quick start guide
├── SECURITY.md                  # Security policy
├── PROJECT_SUMMARY.md           # Project overview
├── FILE_ORGANIZATION.md         # File structure guide
└── DIRECTORY_TREE.md            # This file

```

## 📂 Directory Purposes

### `/frontend` - Frontend Application

All client-side code including HTML, CSS, JavaScript, assets, and data files.

**Run the frontend:**

```bash
cd frontend
python -m http.server 8000
# Visit http://localhost:8000
```

**Key Features:**

- Product catalog with filtering
- Custom designer tool (5-step customization)
- Shopping cart and checkout
- Admin panel with reports and order management
- Shipping and pickup module
- User account management
- Appointment booking system

### `/backend` - Backend API (Planned)

Reserved for future API development to replace localStorage with real database.

**Planned Features (Issue #13):**

- RESTful API endpoints
- Database integration (MongoDB/PostgreSQL/MySQL)
- Authentication (JWT tokens)
- Payment processing (Stripe, Razorpay)
- Order management system
- Email/SMS notifications
- Admin API services

**Technology Options:**

- Node.js + Express
- Python + FastAPI
- Python + Django
- .NET Core

### `/docs` - Documentation

Project documentation including architecture, API specs, and guides.

### `/.github` - GitHub Configuration

CI/CD workflows, issue templates, and GitHub-specific config.

## 🎯 Key Files

| File                              | Purpose          | Status                       |
| --------------------------------- | ---------------- | ---------------------------- |
| `frontend/index.html`             | Main storefront  | ✅ Complete                  |
| `frontend/admin.html`             | Admin dashboard  | ✅ Complete (Issues #8, #10) |
| `frontend/css/style.css`          | Main styles      | ✅ Complete                  |
| `frontend/js/modules/shipping.js` | Shipping system  | ✅ Complete (Issue #10)      |
| `frontend/js/modules/checkout.js` | Checkout process | ✅ Complete                  |
| `frontend/js/admin/admin.js`      | Admin logic      | ✅ Complete (Issues #8, #10) |
| `backend/README.md`               | Backend plan     | 📝 Planning                  |
| `LICENSE`                         | MIT License      | ✅ New                       |

## 📊 Code Statistics

### Frontend

- **Total Lines**: ~12,000+
- **HTML Files**: 3 (index.html, admin-login.html, admin.html)
- **CSS Files**: 2 (style.css 3217 lines, admin.css 1136 lines)
- **JS Modules**: 11 feature modules
- **JS Utils**: 11 utility files
- **JS Services**: 3 service files
- **JSON Data**: 5 data files

### Recent Additions

- **Issue #8**: Admin reports (Sales, Inventory, Performance) - 415 lines
- **Issue #10**: Shipping module - 484 lines
- **Issue #10**: Orders management - 386 lines

## 🔄 Recent Changes

### Repository Reorganization (Latest Commit)

- ✅ Created `frontend/` directory
- ✅ Created `backend/` directory with planning docs
- ✅ Moved all HTML, CSS, JS, assets to `frontend/`
- ✅ Added MIT License
- ✅ Updated README.md and .gitignore
- ✅ Updated documentation

### Benefits

1. **Clean Structure**: Separation between frontend and backend
2. **Scalability**: Easy to add backend without affecting frontend
3. **Maintainability**: Clear organization
4. **Industry Standard**: Follows monorepo best practices
5. **Team Collaboration**: Different teams can work independently

## 🚀 Quick Start

### For Developers

```bash
# Clone repository
git clone https://github.com/margish2/KalaKrutiAnand.git

# Navigate to project
cd KalaKrutiAnand

# Run frontend
cd frontend
python -m http.server 8000

# Visit http://localhost:8000
```

### For Contributors

```bash
# Install dependencies
npm install

# Run linting
npm run lint

# Format code
npm run format

# See QUICKSTART.md for detailed setup
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Last Updated**: December 3, 2025  
**Current Branch**: shippingPickupModule  
**Status**: Frontend complete, backend planned
