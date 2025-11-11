/**
 * DOM Helper Utility
 * Provides DOM manipulation helpers
 */

export const DOM = {
  /**
   * Query selector shorthand
   * @param {string} selector - CSS selector
   * @param {Element} context - Context element
   * @returns {Element} Found element
   */
  $(selector, context = document) {
    return context.querySelector(selector);
  },

  /**
   * Query selector all shorthand
   * @param {string} selector - CSS selector
   * @param {Element} context - Context element
   * @returns {NodeList} Found elements
   */
  $$(selector, context = document) {
    return context.querySelectorAll(selector);
  },

  /**
   * Add event listener with delegation
   * @param {Element} parent - Parent element
   * @param {string} selector - Child selector
   * @param {string} event - Event name
   * @param {Function} handler - Event handler
   */
  on(parent, selector, event, handler) {
    parent.addEventListener(event, (e) => {
      const target = e.target.closest(selector);
      if (target) {
        handler.call(target, e);
      }
    });
  },

  /**
   * Add class to element
   * @param {Element} element - Target element
   * @param {string} className - Class name
   */
  addClass(element, className) {
    element?.classList.add(className);
  },

  /**
   * Remove class from element
   * @param {Element} element - Target element
   * @param {string} className - Class name
   */
  removeClass(element, className) {
    element?.classList.remove(className);
  },

  /**
   * Toggle class on element
   * @param {Element} element - Target element
   * @param {string} className - Class name
   */
  toggleClass(element, className) {
    element?.classList.toggle(className);
  },

  /**
   * Show element
   * @param {Element} element - Target element
   */
  show(element) {
    if (element) {
      element.style.display = '';
      element.classList.remove('hidden');
    }
  },

  /**
   * Hide element
   * @param {Element} element - Target element
   */
  hide(element) {
    if (element) {
      element.classList.add('hidden');
    }
  },

  /**
   * Create element with attributes
   * @param {string} tag - HTML tag name
   * @param {Object} attrs - Attributes object
   * @param {string} content - Inner HTML content
   * @returns {Element} Created element
   */
  create(tag, attrs = {}, content = '') {
    const element = document.createElement(tag);
    
    Object.entries(attrs).forEach(([key, value]) => {
      if (key === 'className') {
        element.className = value;
      } else if (key === 'dataset') {
        Object.entries(value).forEach(([dataKey, dataValue]) => {
          element.dataset[dataKey] = dataValue;
        });
      } else {
        element.setAttribute(key, value);
      }
    });

    if (content) {
      element.innerHTML = content;
    }

    return element;
  },

  /**
   * Empty element content
   * @param {Element} element - Target element
   */
  empty(element) {
    if (element) {
      element.innerHTML = '';
    }
  },

  /**
   * Scroll to element
   * @param {Element} element - Target element
   * @param {Object} options - Scroll options
   */
  scrollTo(element, options = {}) {
    element?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
      ...options
    });
  },

  /**
   * Get form data as object
   * @param {HTMLFormElement} form - Form element
   * @returns {Object} Form data object
   */
  getFormData(form) {
    const formData = new FormData(form);
    const data = {};
    
    for (const [key, value] of formData.entries()) {
      data[key] = value;
    }
    
    return data;
  }
};
