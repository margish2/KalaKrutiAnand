# Development Setup Guide

## Prerequisites

- **Code Editor**: VS Code recommended
- **Browser**: Chrome/Firefox with DevTools
- **Git**: For version control
- **Optional**: Node.js for development server

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/margish2/KalaKrutiAnand.git
cd KalaKrutiAnand
```

### 2. Project Structure

```
KalaKrutiAnand/
├── index.html          # Main HTML file
├── style.css           # Main stylesheet
├── js/                 # JavaScript modules
│   ├── modules/       # Feature modules
│   └── utils/         # Utility functions
├── data/              # Static JSON data
├── config/            # Configuration files
├── assets/            # Images, fonts, icons
└── docs/              # Documentation
```

### 3. Running Locally

#### Option 1: Simple HTTP Server (Recommended)

Using Python:

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

Using Node.js:

```bash
npx http-server -p 8000
```

Using PHP:

```bash
php -S localhost:8000
```

Visit: `http://localhost:8000`

#### Option 2: VS Code Live Server

1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

#### Option 3: Direct File Opening

Simply open `index.html` in your browser. Note: Some features may not work due to CORS restrictions.

## Development Workflow

### 1. Create a Feature Branch

```bash
git checkout -b feature/your-feature-name
```

### 2. Make Changes

Edit files as needed. The project uses:

- Vanilla JavaScript (ES6+ modules)
- CSS Custom Properties
- JSON for data storage

### 3. Test Changes

- Test in multiple browsers (Chrome, Firefox, Safari)
- Test responsive design (mobile, tablet, desktop)
- Check browser console for errors
- Verify all features work

### 4. Commit Changes

```bash
git add .
git commit -m "Add: Brief description of changes"
git push origin feature/your-feature-name
```

### 5. Create Pull Request

On GitHub, create a pull request from your feature branch to main.

## Code Style Guidelines

### JavaScript

```javascript
// Use ES6+ features
const items = [];
const filteredItems = items.filter((item) => item.active);

// Use meaningful variable names
const userShoppingCart = [];
const totalPrice = calculateTotal();

// Add JSDoc comments for functions
/**
 * Calculate total price of items
 * @param {Array} items - Array of cart items
 * @returns {number} Total price
 */
function calculateTotal(items) {
  // Implementation
}

// Use async/await for promises
async function loadProducts() {
  try {
    const response = await fetch('/data/products.json');
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error loading products:', error);
  }
}
```

### CSS

```css
/* Use CSS custom properties */
:root {
  --color-primary: #dc143c;
  --spacing-base: 16px;
}

/* Use BEM naming convention */
.product-card {
}
.product-card__image {
}
.product-card__title {
}
.product-card--featured {
}

/* Group related properties */
.element {
  /* Positioning */
  position: relative;
  top: 0;

  /* Display & Box Model */
  display: flex;
  width: 100%;
  padding: 16px;

  /* Typography */
  font-size: 16px;
  color: var(--color-text);

  /* Visual */
  background: white;
  border: 1px solid var(--color-border);

  /* Misc */
  transition: all 0.3s ease;
}
```

### HTML

```html
<!-- Use semantic HTML -->
<header></header>
<nav></nav>
<main>
  <section></section>
  <article></article>
</main>
<footer></footer>

<!-- Add accessibility attributes -->
<button aria-label="Add to cart">🛒</button>

<!-- Use data attributes for JS hooks -->
<button data-action="add-to-cart" data-product-id="cc-001">Add to Cart</button>
```

## Module Development

### Creating a New Module

1. Create file in `js/modules/`:

```javascript
// js/modules/wishlist.js

export const Wishlist = {
  items: [],

  init() {
    // Initialize module
  },

  addItem(item) {
    // Add item to wishlist
  },
};
```

2. Import in main app:

```javascript
// js/app.js
import { Wishlist } from './modules/wishlist.js';

Wishlist.init();
```

### Module Template

```javascript
/**
 * ModuleName Module
 * Description of what this module does
 */

export const ModuleName = {
  // State
  data: [],
  config: {},

  /**
   * Initialize module
   */
  init() {
    this.loadData();
    this.setupListeners();
    this.render();
  },

  /**
   * Load data
   */
  async loadData() {
    // Fetch data
  },

  /**
   * Setup event listeners
   */
  setupListeners() {
    // Add event listeners
  },

  /**
   * Render to DOM
   */
  render() {
    // Update UI
  },
};
```

## Testing

### Manual Testing Checklist

#### Navigation

- [ ] All nav links work
- [ ] Browser back/forward works
- [ ] URL hash updates correctly
- [ ] Active nav state updates

#### Products

- [ ] Products load and display
- [ ] Filters work correctly
- [ ] Product details show properly
- [ ] Add to cart functions

#### Customizer

- [ ] All 5 steps accessible
- [ ] Selections persist across steps
- [ ] Price updates correctly
- [ ] Validation works
- [ ] Can complete custom order

#### Cart

- [ ] Items add to cart
- [ ] Quantity updates
- [ ] Remove item works
- [ ] Totals calculate correctly
- [ ] Cart persists on refresh

#### Checkout

- [ ] Form validation works
- [ ] Payment method switching
- [ ] Order submission
- [ ] Confirmation modal

#### Appointments

- [ ] Calendar displays slots
- [ ] Slot selection works
- [ ] Form submission
- [ ] Confirmation

#### Account

- [ ] Login/register forms
- [ ] Tab switching
- [ ] Profile updates
- [ ] Order history displays

### Browser Testing

Test in:

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

### Responsive Testing

Test at breakpoints:

- Mobile: 375px, 414px
- Tablet: 768px, 1024px
- Desktop: 1280px, 1920px

## Debugging Tips

### Browser DevTools

```javascript
// Add debug logs
console.log('Cart items:', cart.items);
console.table(products);

// Use debugger
debugger; // Execution will pause here

// Check performance
console.time('loadProducts');
await loadProducts();
console.timeEnd('loadProducts');
```

### Common Issues

**Module not found:**

- Check file path in import statement
- Ensure file extension `.js` is included
- Verify file exists

**CORS errors:**

- Use a local server (don't open files directly)
- Check browser console for details

**localStorage not working:**

- Check browser privacy settings
- Ensure you're not in incognito mode
- Check for JSON parse errors

**Styles not applying:**

- Check CSS selector specificity
- Look for typos in class names
- Verify CSS file is linked in HTML
- Clear browser cache

## VS Code Setup

### Recommended Extensions

- **Live Server**: Launch dev server
- **ESLint**: JavaScript linting
- **Prettier**: Code formatting
- **Path Intellisense**: Autocomplete file paths
- **GitLens**: Git integration
- **Error Lens**: Inline error messages

### Workspace Settings

Create `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.tabSize": 2,
  "files.autoSave": "onFocusChange",
  "emmet.includeLanguages": {
    "javascript": "javascriptreact"
  }
}
```

### Snippets

Create custom snippets for faster development.

## Git Workflow

### Branch Naming

- `feature/add-wishlist` - New features
- `fix/cart-calculation-bug` - Bug fixes
- `refactor/cleanup-css` - Code refactoring
- `docs/update-readme` - Documentation

### Commit Messages

```
Add: New feature
Fix: Bug fix
Update: Changes to existing functionality
Refactor: Code restructuring
Docs: Documentation changes
Style: Code formatting
Test: Adding tests
Chore: Maintenance tasks
```

### Before Committing

```bash
# Check status
git status

# Review changes
git diff

# Stage specific files
git add js/modules/cart.js

# Commit with message
git commit -m "Fix: Cart total calculation error"
```

## Resources

- [MDN Web Docs](https://developer.mozilla.org/)
- [CSS Tricks](https://css-tricks.com/)
- [JavaScript.info](https://javascript.info/)
- [Can I Use](https://caniuse.com/)

## Getting Help

- Check documentation in `/docs`
- Review existing code in modules
- Search GitHub issues
- Contact: dev@kalakrutianand.com
