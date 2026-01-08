/**
 * Customizer Module
 * Handles the 5-step custom design process
 */

export const Customizer = {
  currentStep: 1,
  totalSteps: 5,
  design: {
    fabric: null,
    colors: [],
    pattern: null,
    style: {
      choliStyle: 'sleeveless',
      chaniyaLength: 'floor',
      dupattaStyle: 'plain',
    },
    measurements: {},
  },
  fabrics: [],
  patterns: [],
  navratriColors: [
    { day: 1, name: 'Red', hex: '#D32F2F', goddess: 'Shailputri' },
    { day: 2, name: 'Royal Blue', hex: '#1976D2', goddess: 'Brahmacharini' },
    { day: 3, name: 'Yellow', hex: '#FBC02D', goddess: 'Chandraghanta' },
    { day: 4, name: 'Green', hex: '#388E3C', goddess: 'Kushmanda' },
    { day: 5, name: 'Grey', hex: '#616161', goddess: 'Skandamata' },
    { day: 6, name: 'Orange', hex: '#F57C00', goddess: 'Katyayani' },
    { day: 7, name: 'White', hex: '#FFFFFF', goddess: 'Kalaratri' },
    { day: 8, name: 'Pink', hex: '#E91E63', goddess: 'Mahagauri' },
    { day: 9, name: 'Sky Blue', hex: '#03A9F4', goddess: 'Siddhidatri' },
  ],

  // Initialize customizer

  async init() {
    console.log('🎨 Customizer initializing...');

    await this.loadFabrics();
    await this.loadPatterns();
    this.renderNavratriColors();
    this.renderMeasurementInputs();
    this.setupStepNavigation();
    this.setupFormListeners();
    this.loadSavedDesign();

    console.log('✅ Customizer initialized');
  },

  // Load fabric options from API

  async loadFabrics() {
    try {
      this.fabrics = [
        { id: 'silk', name: 'Pure Silk', price: 150, image: '/assets/images/fabrics/silk.jpg' },
        {
          id: 'cotton',
          name: 'Premium Cotton',
          price: 80,
          image: '/assets/images/fabrics/cotton.jpg',
        },
        {
          id: 'georgette',
          name: 'Georgette',
          price: 120,
          image: '/assets/images/fabrics/georgette.jpg',
        },
        { id: 'chiffon', name: 'Chiffon', price: 100, image: '/assets/images/fabrics/chiffon.jpg' },
        { id: 'velvet', name: 'Velvet', price: 180, image: '/assets/images/fabrics/velvet.jpg' },
        { id: 'brocade', name: 'Brocade', price: 200, image: '/assets/images/fabrics/brocade.jpg' },
      ];
      this.renderFabrics();
    } catch (error) {
      console.error('Error loading fabrics:', error);
    }
  },

  // Load pattern options
  async loadPatterns() {
    try {
      this.patterns = [
        { id: 'plain', name: 'Plain', price: 0, image: '/assets/images/patterns/plain.jpg' },
        {
          id: 'embroidered',
          name: 'Embroidered',
          price: 50,
          image: '/assets/images/patterns/embroidered.jpg',
        },
        {
          id: 'mirror-work',
          name: 'Mirror Work',
          price: 60,
          image: '/assets/images/patterns/mirror.jpg',
        },
        { id: 'sequin', name: 'Sequin', price: 70, image: '/assets/images/patterns/sequin.jpg' },
        { id: 'printed', name: 'Printed', price: 30, image: '/assets/images/patterns/printed.jpg' },
        {
          id: 'zari-work',
          name: 'Zari Work',
          price: 100,
          image: '/assets/images/patterns/zari.jpg',
        },
      ];
      this.renderPatterns();
    } catch (error) {
      console.error('Error loading patterns:', error);
    }
  },

  // Render fabric options
  renderFabrics() {
    const container = document.getElementById('fabric-selection');
    if (!container) return;

    container.innerHTML = this.fabrics
      .map(
        (fabric) => `
      <div class="fabric-option" data-fabric-id="${fabric.id}">
        <img src="${fabric.image}" alt="${fabric.name}" onerror="this.src='/assets/images/placeholder.jpg'">
        <h3>${fabric.name}</h3>
        <p class="price">$${fabric.price}</p>
      </div>
    `
      )
      .join('');

    container.querySelectorAll('.fabric-option').forEach((el) => {
      el.addEventListener('click', () => {
        const fabricId = el.getAttribute('data-fabric-id');
        const fabric = this.fabrics.find((f) => f.id === fabricId);
        this.selectFabric(fabric);
      });
    });
  },

  // Render pattern options
  renderPatterns() {
    const container = document.getElementById('pattern-selection');
    if (!container) return;

    container.innerHTML = this.patterns
      .map(
        (pattern) => `
      <div class="pattern-option" data-pattern-id="${pattern.id}">
        <img src="${pattern.image}" alt="${pattern.name}" onerror="this.src='/assets/images/placeholder.jpg'">
        <h3>${pattern.name}</h3>
        <p class="price">+$${pattern.price}</p>
      </div>
    `
      )
      .join('');

    container.querySelectorAll('.pattern-option').forEach((el) => {
      el.addEventListener('click', () => {
        const patternId = el.getAttribute('data-pattern-id');
        const pattern = this.patterns.find((p) => p.id === patternId);
        this.selectPattern(pattern);
      });
    });
  },

  // Render Navratri color options
  renderNavratriColors() {
    const container = document.getElementById('navratri-color-selection');
    if (!container) return;

    container.innerHTML = this.navratriColors
      .map(
        (color) => `
      <div class="color-option" data-color="${color.hex}">
        <div class="color-swatch" style="background-color: ${color.hex};"></div>
        <div class="color-info">
          <div class="color-day">Day ${color.day}</div>
          <div class="color-name">${color.name}</div>
          <div class="color-goddess">${color.goddess}</div>
        </div>
      </div>
    `
      )
      .join('');

    container.querySelectorAll('.color-option').forEach((el) => {
      el.addEventListener('click', () => {
        const color = el.getAttribute('data-color');
        this.toggleColor(color);
        el.classList.toggle('selected');
      });
    });

    // Custom color picker
    const customColorInput = document.getElementById('custom-color');
    if (customColorInput) {
      customColorInput.addEventListener('change', (e) => {
        this.toggleColor(e.target.value);
        this.updateSelectedColors();
      });
    }
  },

  // Update selected colors display
  updateSelectedColors() {
    const container = document.getElementById('selected-colors');
    if (!container) return;

    container.innerHTML = this.design.colors
      .map(
        (color) => `
      <div class="selected-color" style="background-color: ${color};" data-color="${color}" title="${color}"></div>
    `
      )
      .join('');

    container.querySelectorAll('.selected-color').forEach((el) => {
      el.addEventListener('click', () => {
        const color = el.getAttribute('data-color');
        this.toggleColor(color);
        this.updateSelectedColors();
      });
    });
  },

  // Render measurement inputs
  renderMeasurementInputs() {
    const container = document.getElementById('measurement-inputs');
    if (!container) return;

    const measurements = [
      { id: 'bust', label: 'Bust', unit: 'inches', placeholder: 'e.g., 34' },
      { id: 'waist', label: 'Waist', unit: 'inches', placeholder: 'e.g., 28' },
      { id: 'hip', label: 'Hip', unit: 'inches', placeholder: 'e.g., 38' },
      { id: 'shoulder', label: 'Shoulder', unit: 'inches', placeholder: 'e.g., 14' },
      { id: 'blouse-length', label: 'Blouse Length', unit: 'inches', placeholder: 'e.g., 14' },
      { id: 'skirt-length', label: 'Skirt Length', unit: 'inches', placeholder: 'e.g., 40' },
      { id: 'sleeve-length', label: 'Sleeve Length', unit: 'inches', placeholder: 'e.g., 18' },
    ];

    container.innerHTML = measurements
      .map(
        (m) => `
      <div class="measurement-input">
        <label for="measure-${m.id}">${m.label}</label>
        <div class="input-with-unit">
          <input 
            type="number" 
            id="measure-${m.id}" 
            name="${m.id}"
            placeholder="${m.placeholder}"
            step="0.5"
            min="0"
          />
          <span class="unit">${m.unit}</span>
        </div>
      </div>
    `
      )
      .join('');
  },

  // Setup step navigation
  setupStepNavigation() {
    const prevBtn = document.getElementById('prev-step');
    const nextBtn = document.getElementById('next-step');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => this.prevStep());
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.nextStep());
    }

    // Step indicator clicks
    document.querySelectorAll('.step-indicator .step').forEach((el) => {
      el.addEventListener('click', () => {
        const step = parseInt(el.getAttribute('data-step'));
        if (step <= this.currentStep) {
          this.goToStep(step);
        }
      });
    });
  },

  // Setup form listeners
  setupFormListeners() {
    // Style radio buttons
    document.querySelectorAll('input[name="choli-style"]').forEach((radio) => {
      radio.addEventListener('change', (e) => {
        this.design.style.choliStyle = e.target.value;
        this.saveDesign();
      });
    });

    document.querySelectorAll('input[name="chaniya-length"]').forEach((radio) => {
      radio.addEventListener('change', (e) => {
        this.design.style.chaniyaLength = e.target.value;
        this.saveDesign();
      });
    });

    document.querySelectorAll('input[name="dupatta-style"]').forEach((radio) => {
      radio.addEventListener('change', (e) => {
        this.design.style.dupattaStyle = e.target.value;
        this.saveDesign();
      });
    });

    // Measurement inputs
    document.querySelectorAll('#measurement-inputs input').forEach((input) => {
      input.addEventListener('change', (e) => {
        this.design.measurements[e.target.name] = parseFloat(e.target.value);
        this.saveDesign();
      });
    });
  },

  // Navigate to next step
  nextStep() {
    if (!this.validateStep()) {
      return;
    }

    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
      this.goToStep(this.currentStep);
    } else {
      this.addToCart();
    }
  },

  // Navigate to previous step
  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
      this.goToStep(this.currentStep);
    }
  },

  /**
   * Go to specific step
   * @param {number} stepNumber - The step to navigate to
   */
  goToStep(stepNumber) {
    // Hide all steps
    document.querySelectorAll('.customizer-step').forEach((step) => {
      step.classList.remove('active');
    });

    // Show target step
    const targetStep = document.getElementById(`step-${stepNumber}`);
    if (targetStep) {
      targetStep.classList.add('active');
    }

    // Update step indicators
    document.querySelectorAll('.step-indicator .step').forEach((el, index) => {
      if (index + 1 < stepNumber) {
        el.classList.add('completed');
        el.classList.remove('active');
      } else if (index + 1 === stepNumber) {
        el.classList.add('active');
        el.classList.remove('completed');
      } else {
        el.classList.remove('active', 'completed');
      }
    });

    // Update buttons
    const prevBtn = document.getElementById('prev-step');
    const nextBtn = document.getElementById('next-step');

    if (prevBtn) {
      prevBtn.style.display = stepNumber === 1 ? 'none' : 'block';
    }

    if (nextBtn) {
      nextBtn.textContent = stepNumber === this.totalSteps ? 'Add to Cart' : 'Next Step';
    }

    this.currentStep = stepNumber;
    this.updatePriceDisplay();
  },

  /**
   * Validate current step before proceeding
   * @returns {boolean} Whether step is valid
   */
  validateStep() {
    switch (this.currentStep) {
      case 1: // Fabric
        if (!this.design.fabric) {
          alert('Please select a fabric');
          return false;
        }
        break;
      case 2: // Colors
        if (this.design.colors.length === 0) {
          alert('Please select at least one color');
          return false;
        }
        break;
      case 3: // Pattern
        if (!this.design.pattern) {
          alert('Please select a pattern');
          return false;
        }
        break;
      case 5: {
        // Measurements
        const requiredMeasurements = ['bust', 'waist', 'hip'];
        const missing = requiredMeasurements.filter((m) => !this.design.measurements[m]);
        if (missing.length > 0) {
          alert(`Please provide measurements for: ${missing.join(', ')}`);
          return false;
        }
        break;
      }
    }
    return true;
  },

  /**
   * Calculate total price based on selections
   * @returns {number} Total price
   */
  calculatePrice() {
    let total = 0;

    if (this.design.fabric) {
      total += this.design.fabric.price;
    }

    if (this.design.pattern) {
      total += this.design.pattern.price;
    }

    // Style customizations
    if (this.design.style.choliStyle === 'full-sleeve') {
      total += 20;
    }

    return total;
  },

  // Update price display
  updatePriceDisplay() {
    const priceEl = document.querySelector('.customizer-summary .total-price');
    if (priceEl) {
      const total = this.calculatePrice();
      priceEl.textContent = `$${total.toFixed(2)}`;
    }

    this.updatePreview();
  },

  // Update design preview
  updatePreview() {
    const detailsEl = document.getElementById('design-preview-details');
    const visualEl = document.getElementById('design-preview-visual');

    if (!detailsEl) return;

    let details = [];

    if (this.design.fabric) {
      details.push(
        `<div class="preview-item"><strong>Fabric:</strong> ${this.design.fabric.name}</div>`
      );
    }

    if (this.design.colors.length > 0) {
      details.push(`
        <div class="preview-item">
          <strong>Colors:</strong>
          <div class="preview-colors">
            ${this.design.colors.map((c) => `<span class="color-dot" style="background: ${c}"></span>`).join('')}
          </div>
        </div>
      `);
    }

    if (this.design.pattern) {
      details.push(
        `<div class="preview-item"><strong>Pattern:</strong> ${this.design.pattern.name}</div>`
      );
    }

    if (this.design.style) {
      details.push(`
        <div class="preview-item">
          <strong>Style:</strong>
          <div class="style-details">
            <small>Choli: ${this.design.style.choliStyle}</small>
            <small>Length: ${this.design.style.chaniyaLength}</small>
            <small>Dupatta: ${this.design.style.dupattaStyle}</small>
          </div>
        </div>
      `);
    }

    detailsEl.innerHTML =
      details.length > 0 ? details.join('') : '<p class="text-muted">No selections yet</p>';

    // Update visual preview with color swatches
    if (visualEl && this.design.colors.length > 0) {
      visualEl.innerHTML = `
        <div class="preview-garment">
          <div class="garment-section choli" style="background: ${this.design.colors[0] || '#ddd'}"></div>
          <div class="garment-section skirt" style="background: ${this.design.colors[this.design.colors.length > 1 ? 1 : 0] || '#ddd'}"></div>
          <div class="garment-section dupatta" style="background: ${this.design.colors[this.design.colors.length > 2 ? 2 : 0] || '#ddd'}"></div>
        </div>
      `;
    } else if (visualEl) {
      visualEl.innerHTML =
        '<div class="preview-placeholder"><p>Make selections to see preview</p></div>';
    }
  },

  /**
   * Select fabric option
   * @param {Object} fabric - Fabric object
   */
  selectFabric(fabric) {
    this.design.fabric = fabric;

    // Update UI selection state
    document.querySelectorAll('.fabric-option').forEach((el) => {
      el.classList.remove('selected');
    });
    document.querySelector(`[data-fabric-id="${fabric.id}"]`)?.classList.add('selected');

    this.updatePriceDisplay();
    this.saveDesign();
  },

  /**
   * Select pattern option
   * @param {Object} pattern - Pattern object
   */
  selectPattern(pattern) {
    this.design.pattern = pattern;

    // Update UI selection state
    document.querySelectorAll('.pattern-option').forEach((el) => {
      el.classList.remove('selected');
    });
    document.querySelector(`[data-pattern-id="${pattern.id}"]`)?.classList.add('selected');

    this.updatePriceDisplay();
    this.saveDesign();
  },

  /**
   * Add/remove color selection
   * @param {string} color - Color hex value
   */
  toggleColor(color) {
    const index = this.design.colors.indexOf(color);
    if (index > -1) {
      this.design.colors.splice(index, 1);
    } else {
      this.design.colors.push(color);
    }

    this.updateSelectedColors();
    this.saveDesign();
  },

  // Save design to localStorage
  saveDesign() {
    try {
      localStorage.setItem('customDesign', JSON.stringify(this.design));

      // If user is logged in, save to user profile
      const user = JSON.parse(localStorage.getItem('user') || 'null');
      if (user && user.id) {
        this.saveToProfile(user.id);
      }
    } catch (error) {
      console.error('Error saving design:', error);
    }
  },

  // Save customization to user profile
  async saveToProfile(userId) {
    try {
      // Store in localStorage with user prefix
      // In production, this would POST to /api/users/:userId/customizations
      localStorage.setItem(`user_${userId}_customization`, JSON.stringify(this.design));
      console.log('✅ Customization saved to user profile');
    } catch (error) {
      console.error('Error saving to profile:', error);
    }
  },

  // Get customization data for sharing with appointments
  getCustomizationForConsultation() {
    return {
      fabric: this.design.fabric,
      colors: this.design.colors,
      pattern: this.design.pattern,
      style: this.design.style,
      measurements: this.design.measurements,
      price: this.calculatePrice(),
      timestamp: new Date().toISOString(),
    };
  },

  // Load saved design from localStorage
  loadSavedDesign() {
    try {
      const saved = localStorage.getItem('customDesign');
      if (saved) {
        this.design = JSON.parse(saved);
        this.restoreDesignUI();
      }
    } catch (error) {
      console.error('Error loading saved design:', error);
    }
  },

  // Restore UI from saved design
  restoreDesignUI() {
    // Restore fabric selection
    if (this.design.fabric) {
      document
        .querySelector(`[data-fabric-id="${this.design.fabric.id}"]`)
        ?.classList.add('selected');
    }

    // Restore pattern selection
    if (this.design.pattern) {
      document
        .querySelector(`[data-pattern-id="${this.design.pattern.id}"]`)
        ?.classList.add('selected');
    }

    // Restore colors
    this.updateSelectedColors();

    // Restore style selections
    if (this.design.style.choliStyle) {
      const choliRadio = document.querySelector(
        `input[name="choli-style"][value="${this.design.style.choliStyle}"]`
      );
      if (choliRadio) choliRadio.checked = true;
    }

    if (this.design.style.chaniyaLength) {
      const lengthRadio = document.querySelector(
        `input[name="chaniya-length"][value="${this.design.style.chaniyaLength}"]`
      );
      if (lengthRadio) lengthRadio.checked = true;
    }

    if (this.design.style.dupattaStyle) {
      const dupattaRadio = document.querySelector(
        `input[name="dupatta-style"][value="${this.design.style.dupattaStyle}"]`
      );
      if (dupattaRadio) dupattaRadio.checked = true;
    }

    // Restore measurements
    Object.keys(this.design.measurements).forEach((key) => {
      const input = document.getElementById(`measure-${key}`);
      if (input) {
        input.value = this.design.measurements[key];
      }
    });

    this.updatePriceDisplay();
  },

  // Add custom design to cart
  async addToCart() {
    if (!this.validateStep()) {
      return;
    }

    // Import Cart module dynamically
    const { Cart } = await import('./cart.js');

    const customProduct = {
      id: `custom-${Date.now()}`,
      name: 'Custom Chaniya Choli',
      price: this.calculatePrice(),
      customization: {
        fabric: this.design.fabric.name,
        colors: this.design.colors,
        pattern: this.design.pattern.name,
        style: this.design.style,
        measurements: this.design.measurements,
      },
      image: this.design.fabric.image,
      quantity: 1,
    };

    Cart.addItem(customProduct);

    alert('Custom design added to cart!');
    this.reset();
  },

  // Reset customizer to initial state
  reset() {
    this.design = {
      fabric: null,
      colors: [],
      pattern: null,
      style: {
        choliStyle: 'sleeveless',
        chaniyaLength: 'floor',
        dupattaStyle: 'plain',
      },
      measurements: {},
    };

    localStorage.removeItem('customDesign');
    this.goToStep(1);

    // Clear all selections
    document.querySelectorAll('.fabric-option, .pattern-option, .color-option').forEach((el) => {
      el.classList.remove('selected');
    });

    // Reset forms
    document.querySelectorAll('#measurement-inputs input').forEach((input) => {
      input.value = '';
    });

    this.updateSelectedColors();
    this.updatePriceDisplay();
  },
};
