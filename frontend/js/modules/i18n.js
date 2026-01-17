/**
 * Internationalization (i18n) Module
 * Handles multi-language support and localization
 */

class I18n {
  constructor() {
    this.currentLanguage = localStorage.getItem('language') || 'en';
    this.currentCurrency = localStorage.getItem('currency') || 'USD';
    this.translations = {};
    this.currencyRates = {};

    this.init();
  }

  async init() {
    // Load translations for current language
    await this.loadTranslations(this.currentLanguage);

    // Load currency exchange rates
    await this.loadCurrencyRates();

    // Apply current language to page
    this.applyLanguage();
  }

  async loadTranslations(lang) {
    try {
      const response = await fetch(`/locales/${lang}.json`);
      if (response.ok) {
        this.translations = await response.json();
      } else {
        console.warn(`Failed to load translations for ${lang}, falling back to English`);
        if (lang !== 'en') {
          const fallback = await fetch('/locales/en.json');
          this.translations = await fallback.json();
        }
      }
    } catch (error) {
      console.error('Error loading translations:', error);
    }
  }

  async loadCurrencyRates() {
    try {
      // In production, fetch from a currency API
      // For now, using static rates
      this.currencyRates = {
        USD: 1,
        EUR: 0.92,
        GBP: 0.79,
        INR: 83.12,
        AED: 3.67,
        CAD: 1.35,
        AUD: 1.52,
      };
    } catch (error) {
      console.error('Error loading currency rates:', error);
    }
  }

  t(key, params = {}) {
    let text = this.getNestedProperty(this.translations, key) || key;

    // Replace parameters in translation
    Object.keys(params).forEach((param) => {
      text = text.replace(new RegExp(`{{${param}}}`, 'g'), params[param]);
    });

    return text;
  }

  getNestedProperty(obj, path) {
    return path.split('.').reduce((current, prop) => current?.[prop], obj);
  }

  async setLanguage(lang) {
    this.currentLanguage = lang;
    localStorage.setItem('language', lang);
    await this.loadTranslations(lang);
    this.applyLanguage();

    // Trigger custom event for language change
    window.dispatchEvent(new CustomEvent('languageChanged', { detail: { language: lang } }));
  }

  setCurrency(currency) {
    this.currentCurrency = currency;
    localStorage.setItem('currency', currency);

    // Trigger custom event for currency change
    window.dispatchEvent(new CustomEvent('currencyChanged', { detail: { currency } }));
  }

  applyLanguage() {
    // Update HTML lang attribute
    document.documentElement.lang = this.currentLanguage;

    // Update all elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const key = element.getAttribute('data-i18n');
      element.textContent = this.t(key);
    });

    // Update all elements with data-i18n-placeholder attribute
    document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
      const key = element.getAttribute('data-i18n-placeholder');
      element.placeholder = this.t(key);
    });
  }

  formatPrice(amount, currencyCode = this.currentCurrency) {
    const convertedAmount = this.convertCurrency(amount, 'USD', currencyCode);

    return new Intl.NumberFormat(this.getLocale(), {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(convertedAmount);
  }

  convertCurrency(amount, fromCurrency, toCurrency) {
    if (fromCurrency === toCurrency) return amount;

    const fromRate = this.currencyRates[fromCurrency] || 1;
    const toRate = this.currencyRates[toCurrency] || 1;

    return (amount / fromRate) * toRate;
  }

  formatDate(date, options = {}) {
    const defaultOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    };

    return new Intl.DateTimeFormat(this.getLocale(), { ...defaultOptions, ...options }).format(
      date
    );
  }

  formatTime(date) {
    return new Intl.DateTimeFormat(this.getLocale(), {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }

  formatDateTime(date) {
    return new Intl.DateTimeFormat(this.getLocale(), {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }

  formatNumber(number, options = {}) {
    return new Intl.NumberFormat(this.getLocale(), options).format(number);
  }

  getLocale() {
    const localeMap = {
      en: 'en-US',
      hi: 'hi-IN',
      gu: 'gu-IN',
      es: 'es-ES',
      fr: 'fr-FR',
      de: 'de-DE',
      ar: 'ar-AE',
    };

    return localeMap[this.currentLanguage] || 'en-US';
  }

  getAvailableLanguages() {
    return [
      { code: 'en', name: 'English', flag: '🇺🇸' },
      { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
      { code: 'gu', name: 'ગુજરાતી', flag: '🇮🇳' },
      { code: 'es', name: 'Español', flag: '🇪🇸' },
      { code: 'fr', name: 'Français', flag: '🇫🇷' },
      { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
      { code: 'ar', name: 'العربية', flag: '🇦🇪' },
    ];
  }

  getAvailableCurrencies() {
    return [
      { code: 'USD', name: 'US Dollar', symbol: '$' },
      { code: 'EUR', name: 'Euro', symbol: '€' },
      { code: 'GBP', name: 'British Pound', symbol: '£' },
      { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
      { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
      { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$' },
      { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
    ];
  }

  getCurrentLanguage() {
    return this.currentLanguage;
  }

  getCurrentCurrency() {
    return this.currentCurrency;
  }

  isRTL() {
    return ['ar', 'he', 'ur'].includes(this.currentLanguage);
  }
}

// Create global instance
window.i18n = new I18n();

export default window.i18n;
