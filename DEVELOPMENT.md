# Development Tools & Debugging Guide

## 🚀 Quick Start

### Option 1: Modern Development (Recommended)

```bash
# Install dependencies
npm install

# Start development server with hot reload
npm run dev
```

Vite will start on http://localhost:3000 with:

- ⚡ Instant hot module replacement (HMR)
- 🔍 Better error overlay
- 📊 Built-in debugging tools
- 🚀 Lightning-fast refresh

### Option 2: Simple Python Server

```bash
npm run serve
```

Opens on http://localhost:8000 (requires manual refresh)

---

## 🔧 Powerful Development Tools

### 1. **Vite Development Server** (Already Added)

```bash
npm run dev
```

**Benefits:**

- Hot Module Replacement (HMR) - changes reflect instantly
- Better error messages with source maps
- Fast build times with ES modules
- Built-in error overlay

### 2. **Built-in Debug Panel** (Already Added)

When running on localhost, a debug panel automatically appears:

- Real-time module loading status
- Performance metrics
- Error tracking
- Click the 🔧 icon to toggle

**Console Commands:**

```javascript
// Health check
Debug.healthCheck();

// Export debug info
Debug.exportDebugInfo();

// Manual logging
Debug.log('Test message', 'info'); // or 'warn', 'error', 'success'
```

### 3. **ESLint + Prettier** (Already Configured)

```bash
# Check for code issues
npm run lint

# Auto-fix code issues
npm run lint:fix

# Format all files
npm run format

# Run all checks
npm run check
```

### 4. **Browser DevTools Shortcuts**

**Chrome/Edge:**

- `F12` or `Ctrl+Shift+I` - Open DevTools
- `Ctrl+Shift+C` - Inspect element
- `Ctrl+Shift+J` - Console
- `Ctrl+P` - Find file
- `Ctrl+Shift+P` - Command palette

**Useful Console Commands:**

```javascript
// Access app instance
window.KalaKrutiApp;

// Check navigation state
Navigation.currentSection;

// View cart contents
Cart.items;

// Test navigation
Navigation.navigateTo('catalog');

// View all products
Products.products;
```

---

## 🐛 Common Issues & Solutions

### Issue 1: "Buttons not responding"

**Symptoms:** Click events don't work
**Causes:**

1. JavaScript errors preventing initialization
2. Event listeners not attached
3. Wrong attribute names

**Debug Steps:**

```javascript
// 1. Check if app initialized
window.KalaKrutiApp.initialized;

// 2. Check button count
document.querySelectorAll('[data-section]').length;

// 3. Test manual navigation
Navigation.navigateTo('catalog');

// 4. Check console for errors
Debug.healthCheck();
```

**Solution:**

- Open DevTools Console (F12)
- Look for red errors
- Check the debug panel for module status

### Issue 2: "Module not loading"

**Symptoms:** Features not working, console errors
**Causes:**

1. Import path incorrect
2. Syntax error in module
3. Missing export

**Debug Steps:**

```bash
# Run linter
npm run lint

# Check build
npm run build
```

### Issue 3: "Styles not applying"

**Symptoms:** Page looks unstyled
**Causes:**

1. CSS file not linked
2. Wrong class names
3. CSS syntax error

**Debug Steps:**

```javascript
// Check loaded stylesheets
Array.from(document.styleSheets).map((s) => s.href);

// Check element styles
getComputedStyle(document.querySelector('.your-element'));
```

---

## 📊 Performance Monitoring

### Lighthouse (Built into Chrome)

1. Open DevTools (F12)
2. Click "Lighthouse" tab
3. Click "Analyze page load"

### Performance API

```javascript
// Page load time
performance.timing.loadEventEnd - performance.timing.navigationStart;

// DOM ready time
performance.timing.domContentLoadedEventEnd - performance.timing.navigationStart;

// Get all performance entries
performance.getEntries();
```

---

## 🔍 Advanced Debugging

### Source Maps

Already enabled in `vite.config.js`:

- See original source in DevTools
- Set breakpoints in original code
- Step through unminified code

### Breakpoints

```javascript
// Add programmatic breakpoint
debugger;

// Conditional breakpoint in DevTools:
// Right-click line number → Add conditional breakpoint
// Example: cart.items.length > 5
```

### Network Monitoring

1. Open DevTools (F12)
2. Go to "Network" tab
3. Reload page
4. Check for:
   - Failed requests (red)
   - Slow requests (timing column)
   - 404 errors

### Error Tracking

```javascript
// All errors are logged to window.errorLog
window.errorLog;

// Get last error
window.errorLog[window.errorLog.length - 1];
```

---

## 🚀 Recommended VS Code Extensions

### Essential:

1. **ESLint** - Real-time error detection
2. **Prettier** - Auto-formatting
3. **Error Lens** - Inline error display
4. **Live Server** - Quick preview
5. **Console Ninja** - Enhanced console in editor

### Helpful:

6. **JavaScript (ES6) code snippets**
7. **Path Intellisense**
8. **Auto Rename Tag**
9. **Bracket Pair Colorizer**
10. **GitLens**

---

## 📝 Best Practices

### 1. Always Check Console First

- Open DevTools Console (F12)
- Look for red errors
- Read the full error message

### 2. Use Debug Panel

- Check module loading status
- Monitor performance
- View real-time logs

### 3. Test Incrementally

```bash
# After making changes:
npm run lint          # Check for errors
npm run format        # Format code
npm run dev           # Test in browser
```

### 4. Use Version Control

```bash
# Before making changes
git checkout -b feature-name

# Commit frequently
git add .
git commit -m "Descriptive message"

# If something breaks
git diff              # See what changed
git checkout -- file  # Revert specific file
```

### 5. Module Pattern

```javascript
// Always use this pattern for new modules
export const ModuleName = {
  // State
  property: value,

  // Initialize
  init() {
    console.log('ModuleName initializing...');
    // Setup code
    console.log('✅ ModuleName initialized');
  },

  // Methods
  method() {
    // Implementation
  },
};
```

---

## 🎯 Quick Commands Reference

```bash
# Development
npm run dev          # Start dev server with HMR
npm run serve        # Simple Python server
npm run build        # Build for production
npm run preview      # Preview production build

# Code Quality
npm run lint         # Check for errors
npm run lint:fix     # Auto-fix errors
npm run format       # Format all files
npm run check        # Lint + format check
npm run validate     # Full validation + build

# Debugging
# (In browser console)
Debug.healthCheck()
Debug.exportDebugInfo()
window.KalaKrutiApp
window.errorLog
```

---

## 🆘 Getting Help

### If you're stuck:

1. Check browser console for errors
2. Run `Debug.healthCheck()`
3. Check `window.errorLog`
4. Run `npm run lint` to find code issues
5. Review this guide

### Error not clear?

```javascript
// Export debug info
const debugInfo = Debug.exportDebugInfo();
console.log(debugInfo);
// Copy and share this output
```

---

## 🎉 Benefits Summary

| Tool             | Before                 | After                       |
| ---------------- | ---------------------- | --------------------------- |
| **Development**  | Manual refresh, slow   | Instant HMR, fast           |
| **Errors**       | Hard to find           | Clear overlay + debug panel |
| **Debugging**    | console.log everywhere | Structured logging + panel  |
| **Code Quality** | Manual checking        | Auto-lint + format          |
| **Performance**  | Guess work             | Real metrics                |

---

**You now have enterprise-grade development tools! 🚀**
