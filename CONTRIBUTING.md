# Contributing to KalaKruti Anand

Thank you for your interest in contributing to KalaKruti Anand! This document provides guidelines and instructions for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for all contributors.

## Getting Started

### Prerequisites

- **Node.js** 18.x or higher
- **npm** 9.x or higher
- **Python** 3.x (for frontend dev server)
- **Git** 2.x or higher

### Development Setup

1. **Fork and Clone the Repository**

   ```bash
   git clone https://github.com/YOUR_USERNAME/KalaKrutiAnand.git
   cd KalaKrutiAnand
   ```

2. **Install Dependencies**

   ```bash
   # Install root dependencies (frontend)
   npm install

   # Install backend dependencies
   cd backend
   npm install
   cd ..
   ```

3. **Environment Variables**
   - Copy `.env.example` to `.env` in the backend directory
   - Configure required environment variables

4. **Start Development Servers**

   **Frontend (Terminal 1):**

   ```bash
   npm run dev
   # Frontend runs on http://localhost:3000
   ```

   **Backend (Terminal 2):**

   ```bash
   cd backend
   npm run dev
   # Backend API runs on http://localhost:3001
   ```

5. **Verify Setup**
   - Visit http://localhost:3000 in your browser
   - Check that the API is running at http://localhost:3001/health

## Project Structure

```
KalaKrutiAnand/
├── frontend/               # Frontend application (Vanilla JS)
│   ├── js/
│   │   ├── modules/       # Feature modules (13 modules)
│   │   ├── utils/         # Utility functions
│   │   └── app.js         # Main entry point
│   ├── css/               # Stylesheets
│   ├── assets/            # Images, fonts, icons
│   └── index.html         # Main HTML file
│
├── backend/               # Backend API (Node.js/Express)
│   ├── routes/           # API route handlers
│   ├── models/           # Data models
│   ├── middleware/       # Express middleware
│   ├── services/         # Business logic services
│   ├── database/         # Database layer
│   └── server.js         # Express server
│
├── tests/                # Frontend tests (Vitest)
├── backend/tests/        # Backend tests (Jest)
├── docs/                 # Documentation
└── .github/              # GitHub configuration
```

## Development Workflow

### Creating a New Feature

1. **Create a Feature Branch**

   ```bash
   git checkout -b feat/your-feature-name
   ```

2. **Make Your Changes**
   - Follow the coding standards below
   - Write tests for new functionality
   - Update documentation as needed

3. **Test Your Changes**

   ```bash
   # Run frontend tests
   npm test

   # Run backend tests
   npm run test:backend

   # Run all tests
   npm run test:all

   # Check code quality
   npm run check
   ```

4. **Commit Your Changes**

   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

5. **Push and Create PR**
   ```bash
   git push origin feat/your-feature-name
   ```
   Then create a Pull Request on GitHub.

## Coding Standards

### JavaScript Style

- **ES6+ Modules:** Use `import/export` syntax
- **Naming Conventions:**
  - `camelCase` for variables and functions
  - `PascalCase` for classes and modules
  - `UPPER_SNAKE_CASE` for constants
- **Code Formatting:** Prettier is configured and runs automatically on commit
- **Linting:** ESLint is configured to catch common errors

### File Organization

- **One module per file:** Each module should be self-contained
- **Logical grouping:** Group related functionality together
- **Imports at top:** All imports should be at the top of the file
- **Exports at bottom:** Export statements should be at the end

### Comments and Documentation

- **JSDoc comments:** Use JSDoc for functions and classes
- **Inline comments:** Explain complex logic
- **README files:** Each major directory should have a README

Example:

```javascript
/**
 * Calculate the total price including tax
 * @param {number} subtotal - The subtotal amount
 * @param {number} taxRate - Tax rate (e.g., 0.08 for 8%)
 * @returns {number} Total price with tax
 */
function calculateTotal(subtotal, taxRate) {
  return subtotal * (1 + taxRate);
}
```

## Testing

### Frontend Testing (Vitest)

- **Location:** `tests/` directory
- **Naming:** `*.test.js`
- **Run tests:** `npm test`
- **Coverage:** `npm run test:coverage`

Example test:

```javascript
import { describe, it, expect } from 'vitest';
import { Cart } from '../frontend/js/modules/cart.js';

describe('Cart Module', () => {
  it('should add item to cart', () => {
    const item = { id: '1', name: 'Product', price: 1000 };
    Cart.addItem(item);
    expect(Cart.items).toHaveLength(1);
  });
});
```

### Backend Testing (Jest + Supertest)

- **Location:** `backend/tests/` directory
- **Naming:** `*.test.js`
- **Run tests:** `npm run test:backend`

Example test:

```javascript
const request = require('supertest');
const app = require('../server');

describe('GET /api/products', () => {
  it('should return products list', async () => {
    const response = await request(app).get('/api/products').expect(200);

    expect(response.body.success).toBe(true);
  });
});
```

### Test Coverage

- Aim for **70%+ code coverage** for new features
- Run `npm run test:coverage` to generate coverage reports
- Coverage reports are in `coverage/` directory

## Commit Guidelines

We use **Conventional Commits** specification for commit messages.

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `build`: Build system or dependencies
- `ci`: CI configuration changes
- `chore`: Other changes

### Examples

```bash
# Feature
git commit -m "feat(cart): add quantity increment/decrement buttons"

# Bug fix
git commit -m "fix(orders): correct email validation in tracking"

# Documentation
git commit -m "docs(api): update orders endpoint documentation"

# Multiple lines
git commit -m "feat(checkout): add payment gateway integration

- Integrate Razorpay payment gateway
- Add payment success/failure handling
- Update order status after payment

Closes #123"
```

### Automated Checks

- **Commitlint:** Validates commit message format automatically
- **Lint-staged:** Runs linters on staged files before commit
- **Pre-commit hooks:** ESLint and Prettier run automatically

## Pull Request Process

### Before Submitting

1. ✅ All tests pass (`npm run test:all`)
2. ✅ Code quality checks pass (`npm run check`)
3. ✅ No console errors or warnings
4. ✅ Documentation is updated
5. ✅ Branch is up to date with `main`

### PR Template

When creating a PR, include:

- **Description:** What changes does this PR introduce?
- **Motivation:** Why are these changes needed?
- **Testing:** How were the changes tested?
- **Screenshots:** For UI changes, include before/after screenshots
- **Related Issues:** Link to related issues (e.g., "Closes #123")

### Review Process

- At least **1 approval** required from maintainers
- All automated checks must pass
- Address all review comments
- Keep the PR focused and atomic

### After Approval

- Squash commits if necessary
- Ensure commit message follows conventions
- Maintainers will merge the PR

## Reporting Bugs

Use the **Bug Report** template when creating an issue.

Include:

- **Description:** Clear description of the bug
- **Steps to Reproduce:** How to reproduce the issue
- **Expected Behavior:** What should happen
- **Actual Behavior:** What actually happens
- **Environment:** Browser, OS, Node version
- **Screenshots:** If applicable

## Suggesting Features

Use the **Feature Request** template when creating an issue.

Include:

- **Problem:** What problem does this solve?
- **Solution:** Proposed solution
- **Alternatives:** Alternative solutions considered
- **Additional Context:** Any other relevant information

## Development Tips

### Hot Reload

- **Frontend:** Vite provides instant hot module replacement
- **Backend:** Nodemon restarts server on file changes

### Debugging

- Use browser DevTools for frontend debugging
- Add `console.log()` statements (remove before committing)
- Check browser console for errors
- Check terminal for backend errors

### Code Formatting

- Run `npm run format` to format all files
- Run `npm run lint:fix` to fix linting issues
- Prettier and ESLint run automatically on commit

### Useful Commands

```bash
# Development
npm run dev              # Start frontend dev server
cd backend && npm run dev # Start backend dev server

# Testing
npm test                 # Run frontend tests
npm run test:ui          # Run tests with UI
npm run test:coverage    # Generate coverage report
npm run test:backend     # Run backend tests
npm run test:all         # Run all tests

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues
npm run format           # Format code with Prettier
npm run check            # Lint + format check
npm run validate         # Full validation (lint + build + test)

# Build
npm run build            # Build for production
npm run preview          # Preview production build
```

## Getting Help

- **Documentation:** Check the `docs/` directory
- **Issues:** Search existing issues on GitHub
- **Discussions:** Use GitHub Discussions for questions
- **Email:** Contact the maintainers

## License

By contributing to KalaKruti Anand, you agree that your contributions will be licensed under the MIT License.

---

**Thank you for contributing! 🎉**
