// Language and Currency Selector UI Component

class LocalizationUI {
  constructor() {
    this.i18n = window.i18n;
    this.init();
  }

  init() {
    this.createSelectors();
    this.bindEvents();
  }

  createSelectors() {
    // Create language selector
    const langSelector = this.createLanguageSelector();
    const currencySelector = this.createCurrencySelector();

    // Add to navbar
    const navbar = document.querySelector('.nav-menu');
    if (navbar) {
      const actionsDiv = navbar.querySelector('.nav-actions') || this.createActionsDiv();

      actionsDiv.insertBefore(currencySelector, actionsDiv.firstChild);
      actionsDiv.insertBefore(langSelector, actionsDiv.firstChild);
    }
  }

  createActionsDiv() {
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'nav-actions';
    document.querySelector('.nav-menu').appendChild(actionsDiv);
    return actionsDiv;
  }

  createLanguageSelector() {
    const container = document.createElement('div');
    container.className = 'language-selector';

    const button = document.createElement('button');
    button.className = 'selector-button';
    button.setAttribute('aria-label', 'Change Language');

    const currentLang = this.i18n
      .getAvailableLanguages()
      .find((lang) => lang.code === this.i18n.getCurrentLanguage());

    button.innerHTML = `
      <span class="selector-icon">${currentLang.flag}</span>
      <span class="selector-text">${currentLang.code.toUpperCase()}</span>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
        <path d="M6 9L1 4h10L6 9z"/>
      </svg>
    `;

    const dropdown = document.createElement('div');
    dropdown.className = 'selector-dropdown';
    dropdown.style.display = 'none';

    this.i18n.getAvailableLanguages().forEach((lang) => {
      const option = document.createElement('button');
      option.className = 'selector-option';
      option.dataset.lang = lang.code;
      if (lang.code === this.i18n.getCurrentLanguage()) {
        option.classList.add('active');
      }
      option.innerHTML = `
        <span class="option-flag">${lang.flag}</span>
        <span class="option-name">${lang.name}</span>
      `;
      dropdown.appendChild(option);
    });

    container.appendChild(button);
    container.appendChild(dropdown);

    return container;
  }

  createCurrencySelector() {
    const container = document.createElement('div');
    container.className = 'currency-selector';

    const button = document.createElement('button');
    button.className = 'selector-button';
    button.setAttribute('aria-label', 'Change Currency');

    const currentCurrency = this.i18n
      .getAvailableCurrencies()
      .find((curr) => curr.code === this.i18n.getCurrentCurrency());

    button.innerHTML = `
      <span class="selector-text">${currentCurrency.symbol} ${currentCurrency.code}</span>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
        <path d="M6 9L1 4h10L6 9z"/>
      </svg>
    `;

    const dropdown = document.createElement('div');
    dropdown.className = 'selector-dropdown';
    dropdown.style.display = 'none';

    this.i18n.getAvailableCurrencies().forEach((currency) => {
      const option = document.createElement('button');
      option.className = 'selector-option';
      option.dataset.currency = currency.code;
      if (currency.code === this.i18n.getCurrentCurrency()) {
        option.classList.add('active');
      }
      option.innerHTML = `
        <span class="option-name">${currency.symbol} ${currency.name}</span>
      `;
      dropdown.appendChild(option);
    });

    container.appendChild(button);
    container.appendChild(dropdown);

    return container;
  }

  bindEvents() {
    // Language selector events
    document.querySelectorAll('.language-selector .selector-button').forEach((button) => {
      button.addEventListener('click', (e) => {
        e.stopPropagation();
        const dropdown = button.nextElementSibling;
        const isVisible = dropdown.style.display === 'block';

        // Close all dropdowns
        this.closeAllDropdowns();

        // Toggle this dropdown
        if (!isVisible) {
          dropdown.style.display = 'block';
        }
      });
    });

    document.querySelectorAll('.language-selector .selector-option').forEach((option) => {
      option.addEventListener('click', async (e) => {
        e.stopPropagation();
        const lang = option.dataset.lang;

        // Update active state
        option.parentElement.querySelectorAll('.selector-option').forEach((opt) => {
          opt.classList.remove('active');
        });
        option.classList.add('active');

        // Change language
        await this.i18n.setLanguage(lang);

        // Update button text
        const langData = this.i18n.getAvailableLanguages().find((l) => l.code === lang);
        const button = option.closest('.language-selector').querySelector('.selector-button');
        button.querySelector('.selector-icon').textContent = langData.flag;
        button.querySelector('.selector-text').textContent = langData.code.toUpperCase();

        // Close dropdown
        this.closeAllDropdowns();

        // Update page content
        this.updatePageContent();
      });
    });

    // Currency selector events
    document.querySelectorAll('.currency-selector .selector-button').forEach((button) => {
      button.addEventListener('click', (e) => {
        e.stopPropagation();
        const dropdown = button.nextElementSibling;
        const isVisible = dropdown.style.display === 'block';

        // Close all dropdowns
        this.closeAllDropdowns();

        // Toggle this dropdown
        if (!isVisible) {
          dropdown.style.display = 'block';
        }
      });
    });

    document.querySelectorAll('.currency-selector .selector-option').forEach((option) => {
      option.addEventListener('click', (e) => {
        e.stopPropagation();
        const currency = option.dataset.currency;

        // Update active state
        option.parentElement.querySelectorAll('.selector-option').forEach((opt) => {
          opt.classList.remove('active');
        });
        option.classList.add('active');

        // Change currency
        this.i18n.setCurrency(currency);

        // Update button text
        const currData = this.i18n.getAvailableCurrencies().find((c) => c.code === currency);
        const button = option.closest('.currency-selector').querySelector('.selector-button');
        button.querySelector('.selector-text').textContent = `${currData.symbol} ${currData.code}`;

        // Close dropdown
        this.closeAllDropdowns();

        // Update prices
        this.updatePrices();
      });
    });

    // Close dropdowns when clicking outside
    document.addEventListener('click', () => {
      this.closeAllDropdowns();
    });

    // Listen for language/currency changes
    window.addEventListener('languageChanged', () => {
      this.updatePageContent();
    });

    window.addEventListener('currencyChanged', () => {
      this.updatePrices();
    });
  }

  closeAllDropdowns() {
    document.querySelectorAll('.selector-dropdown').forEach((dropdown) => {
      dropdown.style.display = 'none';
    });
  }

  updatePageContent() {
    // Update all translatable elements
    this.i18n.applyLanguage();

    // Update RTL/LTR direction
    if (this.i18n.isRTL()) {
      document.documentElement.setAttribute('dir', 'rtl');
    } else {
      document.documentElement.setAttribute('dir', 'ltr');
    }
  }

  updatePrices() {
    // Update all price elements
    document.querySelectorAll('[data-price]').forEach((element) => {
      const basePrice = parseFloat(element.getAttribute('data-price'));
      element.textContent = this.i18n.formatPrice(basePrice);
    });
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.localizationUI = new LocalizationUI();
  });
} else {
  window.localizationUI = new LocalizationUI();
}

export default LocalizationUI;
