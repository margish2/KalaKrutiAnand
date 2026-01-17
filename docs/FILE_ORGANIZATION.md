# File Organization Guide

## 📍 Where Files Belong

### **Root Level Files**

Files that MUST stay in the root directory:

#### `index.html` ✅ ROOT ENTRY POINT

**Location**: `/index.html`  
**Why**:

- This is the main entry point of your application
- Web servers look for `index.html` in the root by default
- Browsers expect it at the domain root: `yoursite.com/index.html`
- **MUST stay in root - DO NOT MOVE**

**Example**:

```
https://kalakrutianand.com/
↓ serves
/index.html
```

---

### **CSS Files**

#### `style.css` ✅ NOW IN css/ FOLDER

**Location**: `/css/style.css`  
**Why**:

- Keeps styles organized and separate from HTML
- Makes it easy to add more stylesheets later
- Standard web development practice
- Better for maintainability

**Referenced in HTML as**:

```html
<link rel="stylesheet" href="css/style.css" />
```

**Future CSS structure** could be:

```
css/
├── style.css           # Main styles
├── responsive.css      # Media queries (optional)
├── components.css      # Component styles (optional)
└── utilities.css       # Helper classes (optional)
```

---

### **JavaScript Files**

#### `app.js` ⚠️ TO BE CREATED IN js/

**Location**: `/js/app.js`  
**Why**:

- All JavaScript should be in `js/` folder
- Main entry point for JavaScript
- Imports and initializes all modules
- Keeps root clean

**Referenced in HTML as**:

```html
<script type="module" src="js/app.js"></script>
```

#### **Modules** ✅ IN js/modules/

**Location**: `/js/modules/*.js`  
**Why**:

- Organized by feature/functionality
- Easy to find specific features
- Promotes code reusability

#### **Utilities** ✅ IN js/utils/

**Location**: `/js/utils/*.js`  
**Why**:

- Helper functions used across modules
- Common functionality in one place
- Reduces code duplication

---

## 📂 Complete File Location Map

```
KalaKrutiAnand/
│
├── index.html              ← ROOT: Main entry point (MUST stay here)
├── README.md               ← ROOT: Project documentation
├── .gitignore              ← ROOT: Git configuration
├── .env.example            ← ROOT: Environment template
├── PROJECT_SUMMARY.md      ← ROOT: Project summary
├── DIRECTORY_TREE.md       ← ROOT: File structure
│
├── css/                    ← CSS FILES GO HERE
│   └── style.css          ← Main stylesheet (MOVED from root)
│
├── js/                     ← ALL JAVASCRIPT HERE
│   ├── app.js             ← Main JS entry (TO BE CREATED)
│   ├── modules/           ← Feature modules
│   │   ├── navigation.js
│   │   ├── cart.js
│   │   ├── products.js
│   │   └── ...
│   └── utils/             ← Helper functions
│       ├── api.js
│       ├── storage.js
│       └── ...
│
├── assets/                 ← STATIC ASSETS
│   ├── images/
│   │   ├── products/      ← Product photos
│   │   ├── patterns/      ← Pattern samples
│   │   └── icons/         ← UI icons
│   └── fonts/             ← Custom fonts
│
├── data/                   ← JSON DATA FILES
│   ├── products.json
│   ├── testimonials.json
│   └── ...
│
├── config/                 ← CONFIGURATION
│   ├── site.json
│   └── payment.json
│
└── docs/                   ← DOCUMENTATION
    ├── README.md
    ├── STRUCTURE.md
    ├── API.md
    ├── DEVELOPMENT.md
    └── DEPLOYMENT.md
```

## 🎯 Why This Organization?

### **Separation of Concerns**

- HTML = Structure (root)
- CSS = Presentation (css/)
- JavaScript = Behavior (js/)
- Assets = Media (assets/)
- Data = Content (data/)
- Config = Settings (config/)
- Docs = Documentation (docs/)

### **Scalability**

Easy to add new files:

- New CSS file? → Add to `css/`
- New feature? → Add module to `js/modules/`
- New data? → Add JSON to `data/`
- New utility? → Add to `js/utils/`

### **Standard Practice**

This follows industry-standard web project organization:

```
Most Modern Web Projects:
├── index.html          ← Root entry
├── css/                ← Stylesheets
├── js/                 ← Scripts
├── assets/             ← Media
└── ...other folders
```

### **Build Tool Friendly**

This structure works well with build tools like:

- Webpack
- Vite
- Parcel
- Rollup

If you add a build process later, it will expect this structure.

## 📝 Path Reference in Files

### **In index.html**:

```html
<!-- CSS -->
<link rel="stylesheet" href="css/style.css" />

<!-- JavaScript (at end of body) -->
<script type="module" src="js/app.js"></script>

<!-- Images -->
<img src="assets/images/products/cc-001-1.jpg" alt="Product" />
```

### **In app.js**:

```javascript
// Import modules (relative paths)
import { Navigation } from './modules/navigation.js';
import { Cart } from './modules/cart.js';
import { API } from './utils/api.js';
```

### **In any module**:

```javascript
// Import utilities (relative from modules/ to utils/)
import { Storage } from '../utils/storage.js';
import { Validator } from '../utils/validation.js';
```

### **In API utility**:

```javascript
// Load data files (relative or absolute)
const response = await fetch('/data/products.json');
// or
const response = await fetch('./data/products.json');
```

## ⚠️ Common Mistakes to Avoid

### **❌ DON'T DO THIS:**

```
KalaKrutiAnand/
├── index.html
├── style.css              ← Wrong (moved to css/)
├── app.js                 ← Wrong (should be in js/)
├── navigation.js          ← Wrong (should be in js/modules/)
└── products.json          ← Wrong (should be in data/)
```

### **✅ DO THIS:**

```
KalaKrutiAnand/
├── index.html             ← Correct (root entry)
├── css/
│   └── style.css         ← Correct
├── js/
│   ├── app.js            ← Correct
│   └── modules/
│       └── navigation.js ← Correct
└── data/
    └── products.json     ← Correct
```

## 🚀 What Changed Today

### **Before:**

```
KalaKrutiAnand/
├── index.html
├── style.css          ← Was in root
└── ...
```

### **After:**

```
KalaKrutiAnand/
├── index.html         ← Still in root (correct)
├── css/
│   └── style.css     ← Moved here ✨
└── ...
```

### **Updated:**

- ✅ Moved `style.css` to `css/style.css`
- ✅ Updated `index.html` to reference `css/style.css`
- ✅ Updated all documentation files

## 📋 Next Files to Add

When you create these files, put them here:

| File to Create  | Location                    | Purpose               |
| --------------- | --------------------------- | --------------------- |
| `app.js`        | `/js/app.js`                | Main JavaScript entry |
| Product images  | `/assets/images/products/`  | Product photos        |
| Pattern samples | `/assets/images/patterns/`  | Pattern thumbnails    |
| Logo            | `/assets/images/logo.png`   | Site branding         |
| Favicon         | `/assets/icons/favicon.ico` | Browser tab icon      |

## ✨ Benefits of Current Structure

1. **Clean Root** - Only essential files in root
2. **Organized** - Everything has its place
3. **Scalable** - Easy to add new files
4. **Standard** - Follows web development best practices
5. **Maintainable** - Easy to find and update files
6. **Professional** - Ready for production deployment

---

**Summary**: `index.html` stays in root (it's the entry point), `style.css` is now properly organized in `css/`, and all JavaScript will go in `js/`. This is the standard, professional way to organize web projects! 🎉
