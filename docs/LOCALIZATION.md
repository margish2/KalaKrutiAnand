# Localization and Multi-Currency Support

This guide explains how to use and extend the internationalization (i18n) and multi-currency features in the KalaKrutiAnand e-commerce platform.

## Overview

The localization system provides:

- **Multi-language support** with 7 languages (English, Hindi, Gujarati, Spanish, French, German, Arabic)
- **Multi-currency conversion** with 7 currencies (USD, EUR, GBP, INR, AED, CAD, AUD)
- **Locale-aware formatting** for dates, times, numbers, and prices
- **RTL (Right-to-Left) support** for languages like Arabic
- **User preference persistence** using localStorage

## Architecture

### Core Components

1. **I18n Module** (`frontend/js/modules/i18n.js`)
   - Translation engine with nested key support
   - Currency conversion system
   - Date/time/number formatting using Intl API
   - RTL detection and management
   - Event-driven language/currency changes

2. **LocalizationUI Module** (`frontend/js/modules/localization-ui.js`)
   - Language selector dropdown with flags
   - Currency selector dropdown
   - Auto-update UI on language/currency changes
   - Mobile-responsive design

3. **Translation Files** (`frontend/locales/*.json`)
   - Structured JSON files per language
   - Hierarchical key organization
   - Parameter substitution support

## Usage

### Basic Translation

Add `data-i18n` attribute to HTML elements:

```html
<h1 data-i18n="hero.title">Exquisite Chaniya Choli Collections</h1>
<p data-i18n="hero.subtitle">Create your perfect traditional outfit...</p>
```

The i18n system will automatically translate these elements when the page loads or language changes.

### Translation with Parameters

Use placeholders in translation strings:

```json
{
  "cart.itemCount": "You have {count} items in your cart"
}
```

Then use in JavaScript:

```javascript
const message = window.i18n.t('cart.itemCount', { count: 5 });
// Output: "You have 5 items in your cart"
```

### Form Placeholders

Use `data-i18n-placeholder` for input placeholders:

```html
<input type="text" data-i18n-placeholder="common.search" placeholder="Search..." />
```

### Price Formatting

Store prices in base currency (USD) with `data-price` attribute:

```html
<span class="price" data-price="1299">$1,299.00</span>
```

The system automatically converts and formats based on user's selected currency:

```javascript
// In JavaScript
const formattedPrice = window.i18n.formatPrice(1299);
// USD: "$1,299.00"
// EUR: "€1,189.54"
// INR: "₹1,08,258.63"
```

### Date Formatting

```javascript
const date = new Date();

// Short date
window.i18n.formatDate(date);
// en-US: "12/15/2023"
// hi-IN: "15/12/2023"

// Long date with time
window.i18n.formatDateTime(date);
// en-US: "December 15, 2023 at 3:30 PM"
// hi-IN: "15 दिसंबर 2023, 3:30 अपराह्न"

// Time only
window.i18n.formatTime(date);
// en-US: "3:30 PM"
// ar-SA: "٣:٣٠ م"
```

### Number Formatting

```javascript
window.i18n.formatNumber(123456.789);
// en-US: "123,456.789"
// hi-IN: "1,23,456.789"
// de-DE: "123.456,789"
```

### Changing Language/Currency

```javascript
// Change language
await window.i18n.setLanguage('hi');

// Change currency
window.i18n.setCurrency('INR');

// Get current selections
const currentLang = window.i18n.getCurrentLanguage(); // 'hi'
const currentCurrency = window.i18n.getCurrentCurrency(); // 'INR'
```

### Listening to Changes

```javascript
// Language change event
window.addEventListener('languageChanged', (event) => {
  console.log('New language:', event.detail.language);
  // Update UI components
});

// Currency change event
window.addEventListener('currencyChanged', (event) => {
  console.log('New currency:', event.detail.currency);
  // Recalculate and update prices
});
```

## Supported Languages

| Code | Language | Native Name | RTL |
| ---- | -------- | ----------- | --- |
| en   | English  | English     | No  |
| hi   | Hindi    | हिन्दी      | No  |
| gu   | Gujarati | ગુજરાતી     | No  |
| es   | Spanish  | Español     | No  |
| fr   | French   | Français    | No  |
| de   | German   | Deutsch     | No  |
| ar   | Arabic   | العربية     | Yes |

## Supported Currencies

| Code | Currency          | Symbol | Exchange Rate (to USD) |
| ---- | ----------------- | ------ | ---------------------- |
| USD  | US Dollar         | $      | 1.00                   |
| EUR  | Euro              | €      | 0.92                   |
| GBP  | British Pound     | £      | 0.79                   |
| INR  | Indian Rupee      | ₹      | 83.33                  |
| AED  | UAE Dirham        | د.إ    | 3.67                   |
| CAD  | Canadian Dollar   | CA$    | 1.35                   |
| AUD  | Australian Dollar | A$     | 1.52                   |

**Note:** Exchange rates are static values. For production, integrate with a live currency API (e.g., exchangerate-api.com).

## Adding a New Language

1. **Create Translation File**

Create `frontend/locales/{languageCode}.json`:

```json
{
  "common": {
    "loading": "Loading...",
    "error": "Error",
    "success": "Success"
  },
  "nav": {
    "home": "Home",
    "shop": "Shop",
    "contact": "Contact"
  }
  // ... more sections
}
```

2. **Register Language in I18n Module**

Edit `frontend/js/modules/i18n.js`:

```javascript
getAvailableLanguages() {
  return [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
    // Add new language
    { code: 'ja', name: '日本語', flag: '🇯🇵' }
  ];
}
```

3. **Update Locale Mapping** (if needed)

```javascript
getLocale() {
  const localeMap = {
    'en': 'en-US',
    'hi': 'hi-IN',
    'ja': 'ja-JP' // Add mapping
  };
  return localeMap[this.currentLanguage] || 'en-US';
}
```

## Adding a New Currency

Edit `frontend/js/modules/i18n.js`:

```javascript
getAvailableCurrencies() {
  return [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    // Add new currency
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥' }
  ];
}

// Add exchange rate
convertCurrency(amount, from, to) {
  const rates = {
    'USD': 1,
    'JPY': 149.50 // Add rate
  };
  // ...
}
```

## Translation File Structure

```json
{
  "common": {
    "search": "Search",
    "loading": "Loading...",
    "error": "Error",
    "success": "Success"
  },
  "nav": {
    "home": "Home",
    "shop": "Shop",
    "customize": "Customize",
    "contact": "Contact"
  },
  "hero": {
    "title": "Exquisite Chaniya Choli Collections",
    "subtitle": "Create your perfect traditional outfit..."
  },
  "products": {
    "addToCart": "Add to Cart",
    "outOfStock": "Out of Stock",
    "quickView": "Quick View"
  },
  "cart": {
    "title": "Shopping Cart",
    "empty": "Your cart is empty",
    "total": "Total",
    "checkout": "Checkout"
  }
  // ... more sections
}
```

## Best Practices

### 1. Key Naming Convention

- Use dot notation for nested keys: `section.subsection.key`
- Use camelCase for key names: `addToCart`, not `add_to_cart`
- Group related translations together

### 2. Avoid Hardcoded Text

❌ **Bad:**

```javascript
alert('Item added to cart');
```

✅ **Good:**

```javascript
alert(window.i18n.t('cart.itemAdded'));
```

### 3. Handle Pluralization

```json
{
  "cart.itemCount": {
    "one": "You have 1 item",
    "other": "You have {count} items"
  }
}
```

### 4. Currency Conversion

- Store all prices in database in base currency (USD)
- Convert to display currency on frontend
- Always show currency symbol/code: `€1,189.54 EUR`

### 5. Date/Time Display

- Use ISO 8601 format for storage: `2023-12-15T15:30:00Z`
- Format for display using i18n methods
- Consider timezone differences

### 6. RTL Support

- Test all layouts with Arabic language
- Use logical CSS properties: `margin-inline-start` instead of `margin-left`
- Mirror directional icons and layouts

### 7. Performance

- Lazy load translation files
- Cache loaded translations
- Minimize translation file size

## Testing

### Manual Testing Checklist

- [ ] Switch between all 7 languages
- [ ] Verify all UI text updates correctly
- [ ] Test RTL layout with Arabic
- [ ] Switch between all 7 currencies
- [ ] Verify price conversion accuracy
- [ ] Test date/time formatting for each locale
- [ ] Verify number formatting (thousands separator, decimal)
- [ ] Test language/currency persistence (refresh page)
- [ ] Test mobile responsive selectors
- [ ] Verify form placeholders translate

### Automated Testing

```javascript
// Example test
describe('I18n Module', () => {
  it('should translate simple keys', () => {
    expect(i18n.t('common.loading')).toBe('Loading...');
  });

  it('should handle parameters', () => {
    expect(i18n.t('cart.itemCount', { count: 5 })).toBe('You have 5 items in your cart');
  });

  it('should convert currencies', () => {
    const converted = i18n.convertCurrency(100, 'USD', 'EUR');
    expect(converted).toBeCloseTo(92, 2);
  });
});
```

## Integration with Backend

### Multi-Currency Pricing API

Create backend endpoint for dynamic currency conversion:

```javascript
// Backend: routes/pricing.js
router.get('/api/pricing/convert', async (req, res) => {
  const { amount, from, to } = req.query;

  // Fetch live exchange rates
  const rates = await fetchExchangeRates();

  const converted = (amount / rates[from]) * rates[to];

  res.json({
    amount: parseFloat(amount),
    from,
    to,
    converted: converted.toFixed(2),
    rate: rates[to] / rates[from],
  });
});
```

### Address Localization

```javascript
// Backend: routes/address.js
router.post('/api/address/validate', async (req, res) => {
  const { country, address } = req.body;

  const formats = {
    US: { fields: ['street', 'city', 'state', 'zip'], postal: /^\d{5}(-\d{4})?$/ },
    IN: { fields: ['street', 'city', 'state', 'pin'], postal: /^\d{6}$/ },
    UK: { fields: ['street', 'city', 'postcode'], postal: /^[A-Z]{1,2}\d{1,2} \d[A-Z]{2}$/ },
  };

  const format = formats[country];
  const valid = format.postal.test(address.postal);

  res.json({ valid, format: format.fields });
});
```

## Troubleshooting

### Translation Not Updating

1. Check browser console for errors
2. Verify translation key exists in JSON file
3. Clear browser cache and localStorage
4. Check file path in network tab

### Currency Conversion Issues

1. Verify exchange rates are up to date
2. Check console for conversion errors
3. Ensure currency code is valid
4. Test with simple conversion: `i18n.convertCurrency(100, 'USD', 'EUR')`

### RTL Layout Broken

1. Check `dir="rtl"` is set on `<html>` element
2. Use logical CSS properties
3. Test with Arabic language
4. Verify CSS rules don't force LTR direction

### Performance Issues

1. Reduce translation file size
2. Lazy load language files
3. Cache loaded translations
4. Minimize DOM updates on language change

## Future Enhancements

1. **Dynamic Exchange Rates**
   - Integrate with exchangerate-api.com
   - Update rates daily
   - Cache rates for performance

2. **Contextual Translations**
   - Gender-specific translations
   - Formal/informal language variations
   - Regional dialects

3. **Translation Management**
   - Admin interface for editing translations
   - Version control for translation files
   - Translation memory for consistency

4. **A/B Testing**
   - Test different translations
   - Measure conversion by language
   - Optimize messaging per market

5. **Localization Analytics**
   - Track language/currency usage
   - Identify missing translations
   - Monitor translation quality

## Resources

- [Intl API Documentation](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl)
- [Unicode CLDR](http://cldr.unicode.org/) - Locale data
- [RTL Styling Guide](https://rtlstyling.com/)
- [Currency API](https://exchangerate-api.com/)
- [i18n Best Practices](https://www.i18next.com/principles/best-practices)

## Support

For issues or questions about localization:

1. Check this documentation
2. Review translation file structure
3. Test in browser console: `window.i18n.t('your.key')`
4. Check browser console for errors
5. Contact development team

---

**Last Updated:** January 2024
**Version:** 1.0.0
