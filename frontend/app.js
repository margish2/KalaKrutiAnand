// Chaniya Choli Couture Application JavaScript

// Application Data
const appData = {
  products: [
    {
      id: 1,
      name: 'Royal Mirror Work Chaniya Choli',
      price: 299,
      fabric: 'Cotton',
      colors: ['Red', 'Blue', 'Green'],
      pattern: 'Mirror Work',
      description: 'Traditional Gujarati mirror work with intricate embroidery',
      image: 'royal-mirror-work.jpg',
      rating: 4.8,
      reviews: 124,
    },
    {
      id: 2,
      name: 'Bandhani Silk Lehenga Set',
      price: 459,
      fabric: 'Silk',
      colors: ['Yellow', 'Pink', 'Orange'],
      pattern: 'Bandhani',
      description: 'Authentic Rajasthani bandhani work on pure silk',
      image: 'bandhani-silk.jpg',
      rating: 4.9,
      reviews: 87,
    },
    {
      id: 3,
      name: 'Kutch Embroidery Chaniya Choli',
      price: 379,
      fabric: 'Georgette',
      colors: ['White', 'Black', 'Peacock Green'],
      pattern: 'Kutch Embroidery',
      description: 'Hand-embroidered Kutch work with traditional motifs',
      image: 'kutch-embroidery.jpg',
      rating: 4.7,
      reviews: 96,
    },
    {
      id: 4,
      name: 'Zari Work Festive Collection',
      price: 599,
      fabric: 'Silk',
      colors: ['Gold', 'Maroon', 'Royal Blue'],
      pattern: 'Zari Work',
      description: 'Heavy zari work perfect for special occasions',
      image: 'zari-work.jpg',
      rating: 4.9,
      reviews: 156,
    },
    {
      id: 5,
      name: 'Traditional Cotton Set',
      price: 199,
      fabric: 'Cotton',
      colors: ['White', 'Red', 'Gold'],
      pattern: 'Thread Embroidery',
      description: 'Comfortable cotton with beautiful thread work',
      image: 'cotton-traditional.jpg',
      rating: 4.6,
      reviews: 78,
    },
    {
      id: 6,
      name: 'Designer Georgette Collection',
      price: 349,
      fabric: 'Georgette',
      colors: ['Black', 'Gold', 'Red'],
      pattern: 'Sequin Work',
      description: 'Modern georgette with stunning sequin embellishments',
      image: 'georgette-designer.jpg',
      rating: 4.8,
      reviews: 112,
    },
  ],
  fabrics: [
    {
      name: 'Cotton',
      price: 0,
      description: 'Breathable and comfortable for dancing',
      properties: ['Lightweight', 'Sweat-absorbent', 'Durable'],
    },
    {
      name: 'Silk',
      price: 150,
      description: 'Luxurious feel with elegant drape',
      properties: ['Premium quality', 'Rich texture', 'Festive look'],
    },
    {
      name: 'Georgette',
      price: 75,
      description: 'Flowing fabric perfect for twirling',
      properties: ['Lightweight', 'Easy care', 'Graceful movement'],
    },
    {
      name: 'Chiffon',
      price: 100,
      description: 'Sheer and delicate with ethereal quality',
      properties: ['Ultra-light', 'Translucent', 'Romantic look'],
    },
  ],
  patterns: [
    {
      name: 'Mirror Work',
      price: 80,
      description: 'Traditional reflective embellishments',
      complexity: 'Medium',
    },
    {
      name: 'Bandhani',
      price: 120,
      description: 'Tie-dye technique creating beautiful patterns',
      complexity: 'High',
    },
    {
      name: 'Kutch Embroidery',
      price: 200,
      description: 'Intricate hand embroidery from Gujarat',
      complexity: 'High',
    },
    {
      name: 'Zari Work',
      price: 300,
      description: 'Metallic thread embroidery for luxury look',
      complexity: 'Very High',
    },
    {
      name: 'Thread Embroidery',
      price: 60,
      description: 'Colorful thread work in various patterns',
      complexity: 'Low',
    },
    {
      name: 'Sequin Work',
      price: 90,
      description: 'Sparkling sequin embellishments',
      complexity: 'Medium',
    },
  ],
  navratri_colors: [
    { day: 1, color: 'White', meaning: 'Purity and new beginnings' },
    { day: 2, color: 'Red', meaning: 'Strength and passion' },
    { day: 3, color: 'Royal Blue', meaning: 'Tranquility and depth' },
    { day: 4, color: 'Yellow', meaning: 'Joy and positivity' },
    { day: 5, color: 'Green', meaning: 'Growth and prosperity' },
    { day: 6, color: 'Grey', meaning: 'Balance and sophistication' },
    { day: 7, color: 'Orange', meaning: 'Energy and enthusiasm' },
    { day: 8, color: 'Peacock Green', meaning: 'Uniqueness and compassion' },
    { day: 9, color: 'Pink', meaning: 'Love and harmony' },
  ],
  appointment_slots: [
    { date: '2025-10-15', time: '10:00 AM', type: 'Store Visit', available: true },
    { date: '2025-10-15', time: '2:00 PM', type: 'Virtual Call', available: true },
    { date: '2025-10-15', time: '4:00 PM', type: 'Store Visit', available: false },
    { date: '2025-10-16', time: '11:00 AM', type: 'Store Visit', available: true },
    { date: '2025-10-16', time: '1:00 PM', type: 'Virtual Call', available: true },
    { date: '2025-10-16', time: '3:00 PM', type: 'Store Visit', available: true },
    { date: '2025-10-17', time: '9:00 AM', type: 'Store Visit', available: true },
    { date: '2025-10-17', time: '11:00 AM', type: 'Virtual Call', available: true },
    { date: '2025-10-17', time: '2:00 PM', type: 'Store Visit', available: true },
  ],
  size_measurements: [
    {
      label: 'Bust',
      field: 'bust',
      unit: 'inches',
      required: true,
      help: 'Measure around the fullest part of your bust',
    },
    {
      label: 'Waist',
      field: 'waist',
      unit: 'inches',
      required: true,
      help: 'Measure around your natural waistline',
    },
    {
      label: 'Hip',
      field: 'hip',
      unit: 'inches',
      required: true,
      help: 'Measure around the fullest part of your hips',
    },
    {
      label: 'Choli Length',
      field: 'choli_length',
      unit: 'inches',
      required: true,
      help: 'From shoulder to desired choli hem',
    },
    {
      label: 'Chaniya Length',
      field: 'chaniya_length',
      unit: 'inches',
      required: true,
      help: 'From waist to desired skirt hem',
    },
    {
      label: 'Shoulder Width',
      field: 'shoulder',
      unit: 'inches',
      required: false,
      help: 'From shoulder point to shoulder point',
    },
  ],
  testimonials: [
    {
      name: 'Priya Sharma',
      text: 'Absolutely beautiful chaniya choli! The customization process was so easy and the quality exceeded my expectations.',
      rating: 5,
      location: 'California',
    },
    {
      name: 'Kavya Patel',
      text: 'Perfect for Navratri celebrations. The measurements were spot-on and the embroidery work is stunning.',
      rating: 5,
      location: 'Texas',
    },
    {
      name: 'Shreya Mehta',
      text: 'Great customer service and beautiful traditional designs. Will definitely order again!',
      rating: 5,
      location: 'New Jersey',
    },
    {
      name: 'Ananya Singh',
      text: 'The gold detailing and red fabric combination was exactly what I wanted. Highly recommend!',
      rating: 5,
      location: 'Florida',
    },
  ],
};

// Application State
let currentSection = 'home';
let cart = [];
let customization = {
  fabric: null,
  color: null,
  pattern: null,
  style: {
    choliStyle: 'sleeveless',
    chaniyaLength: 'floor',
    dupattaStyle: 'plain',
  },
  measurements: {},
};
let currentStep = 1;
let selectedAppointment = null;

// Color mapping for visual display
const colorMap = {
  White: '#FFFFFF',
  Red: '#DC143C',
  'Royal Blue': '#1D4ED8',
  Yellow: '#FFD700',
  Green: '#16A34A',
  Grey: '#6B7280',
  Orange: '#EA580C',
  'Peacock Green': '#059669',
  Pink: '#EC4899',
  Blue: '#2563EB',
  Black: '#000000',
  Gold: '#FFD700',
  Maroon: '#7C2D12',
};

// Initialize Application
document.addEventListener('DOMContentLoaded', function () {
  initializeApp();
});

function initializeApp() {
  setupNavigation();
  loadCartFromStorage();
  renderHomePage();
  renderCatalogPage();
  renderCustomizer();
  renderAppointments();
  renderCart();
  renderCheckout();
  renderAccount();
  updateCartCount();
}

// Navigation System
function setupNavigation() {
  const navLinks = document.querySelectorAll('[data-section]');
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const section = link.getAttribute('data-section');
      showSection(section);
    });
  });
}

function showSection(sectionName) {
  // Hide all sections
  const sections = document.querySelectorAll('.section');
  sections.forEach((section) => section.classList.remove('active'));

  // Show target section
  const targetSection = document.getElementById(sectionName);
  if (targetSection) {
    targetSection.classList.add('active');
    currentSection = sectionName;
  }
}

// Home Page Rendering
function renderHomePage() {
  renderFeaturedProducts();
  renderNavratriColors();
  renderTestimonials();
}

function renderFeaturedProducts() {
  const container = document.getElementById('featured-products');
  if (!container) return;

  container.innerHTML = appData.products
    .map(
      (product) => `
    <div class="product-card">
      <div class="product-image">👗</div>
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <div class="product-price">$${product.price}</div>
        <div class="product-details">${product.fabric} • ${product.pattern}</div>
        <div class="product-rating">
          <span class="rating-stars">${'⭐'.repeat(Math.floor(product.rating))}</span>
          <span>(${product.reviews} reviews)</span>
        </div>
        <div class="product-actions">
          <button class="btn btn--primary btn--sm" onclick="addToCart(${product.id})">Add to Cart</button>
          <button class="btn btn--outline btn--sm" onclick="viewProduct(${product.id})">View Details</button>
        </div>
      </div>
    </div>
  `
    )
    .join('');
}

function renderNavratriColors() {
  const container = document.getElementById('navratri-colors');
  if (!container) return;

  container.innerHTML = appData.navratri_colors
    .map(
      (item) => `
    <div class="navratri-color">
      <div class="color-circle" style="background-color: ${colorMap[item.color] || '#CCC'}"></div>
      <div class="color-day">Day ${item.day}</div>
      <div class="color-name">${item.color}</div>
      <div class="color-meaning">${item.meaning}</div>
    </div>
  `
    )
    .join('');
}

function renderTestimonials() {
  const container = document.getElementById('testimonials');
  if (!container) return;

  container.innerHTML = appData.testimonials
    .map(
      (testimonial) => `
    <div class="testimonial-card">
      <div class="testimonial-text">"${testimonial.text}"</div>
      <div class="testimonial-author">
        <div class="author-info">
          <h4>${testimonial.name}</h4>
          <div class="author-location">${testimonial.location}</div>
        </div>
        <div class="testimonial-rating">${'⭐'.repeat(testimonial.rating)}</div>
      </div>
    </div>
  `
    )
    .join('');
}

// Catalog Page
function renderCatalogPage() {
  populateFilters();
  renderProductsGrid();
  setupFilters();
}

function populateFilters() {
  const fabricFilter = document.getElementById('fabric-filter');
  const patternFilter = document.getElementById('pattern-filter');

  if (fabricFilter) {
    const fabrics = [...new Set(appData.products.map((p) => p.fabric))];
    fabrics.forEach((fabric) => {
      const option = document.createElement('option');
      option.value = fabric;
      option.textContent = fabric;
      fabricFilter.appendChild(option);
    });
  }

  if (patternFilter) {
    const patterns = [...new Set(appData.products.map((p) => p.pattern))];
    patterns.forEach((pattern) => {
      const option = document.createElement('option');
      option.value = pattern;
      option.textContent = pattern;
      patternFilter.appendChild(option);
    });
  }
}

function renderProductsGrid(filteredProducts = appData.products) {
  const container = document.getElementById('products-grid');
  if (!container) return;

  container.innerHTML = filteredProducts
    .map(
      (product) => `
    <div class="product-card">
      <div class="product-image">👗</div>
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <div class="product-price">$${product.price}</div>
        <div class="product-details">${product.description}</div>
        <div class="product-details"><strong>Fabric:</strong> ${product.fabric} • <strong>Pattern:</strong> ${product.pattern}</div>
        <div class="product-rating">
          <span class="rating-stars">${'⭐'.repeat(Math.floor(product.rating))}</span>
          <span>(${product.reviews} reviews)</span>
        </div>
        <div class="product-actions">
          <button class="btn btn--primary" onclick="addToCart(${product.id})">Add to Cart</button>
        </div>
      </div>
    </div>
  `
    )
    .join('');
}

function setupFilters() {
  const filters = ['fabric-filter', 'pattern-filter', 'price-filter'];
  filters.forEach((filterId) => {
    const filter = document.getElementById(filterId);
    if (filter) {
      filter.addEventListener('change', applyFilters);
    }
  });
}

function applyFilters() {
  const fabricFilter = document.getElementById('fabric-filter').value;
  const patternFilter = document.getElementById('pattern-filter').value;
  const priceFilter = document.getElementById('price-filter').value;

  let filtered = appData.products;

  if (fabricFilter) {
    filtered = filtered.filter((p) => p.fabric === fabricFilter);
  }

  if (patternFilter) {
    filtered = filtered.filter((p) => p.pattern === patternFilter);
  }

  if (priceFilter) {
    const [min, max] = priceFilter.includes('+')
      ? [parseInt(priceFilter.replace('+', '')), Infinity]
      : priceFilter.split('-').map((n) => parseInt(n));
    filtered = filtered.filter((p) => p.price >= min && p.price <= max);
  }

  renderProductsGrid(filtered);
}

// Customizer
function renderCustomizer() {
  renderFabricSelection();
  renderColorSelection();
  renderPatternSelection();
  renderMeasurements();
  setupCustomizerNavigation();
}

function renderFabricSelection() {
  const container = document.getElementById('fabric-selection');
  if (!container) return;

  container.innerHTML = appData.fabrics
    .map(
      (fabric) => `
    <div class="fabric-option" onclick="selectFabric('${fabric.name}')">
      <div class="fabric-name">${fabric.name}</div>
      <div class="fabric-price">${fabric.price > 0 ? `+$${fabric.price}` : 'Base Price'}</div>
      <div class="fabric-description">${fabric.description}</div>
      <div class="fabric-properties">
        ${fabric.properties.map((prop) => `<span class="fabric-property">${prop}</span>`).join('')}
      </div>
    </div>
  `
    )
    .join('');
}

function renderColorSelection() {
  const navratriContainer = document.getElementById('navratri-color-selection');
  if (navratriContainer) {
    navratriContainer.innerHTML = appData.navratri_colors
      .map(
        (item) => `
      <div class="color-option" onclick="selectColor('${item.color}')">
        <div class="color-preview" style="background-color: ${colorMap[item.color]}"></div>
        <div class="color-name">${item.color}</div>
        <div class="color-day">Day ${item.day}</div>
      </div>
    `
      )
      .join('');
  }

  const customColorPicker = document.getElementById('custom-color');
  if (customColorPicker) {
    customColorPicker.addEventListener('change', (e) => {
      selectColor(e.target.value);
    });
  }
}

function renderPatternSelection() {
  const container = document.getElementById('pattern-selection');
  if (!container) return;

  container.innerHTML = appData.patterns
    .map(
      (pattern) => `
    <div class="pattern-option" onclick="selectPattern('${pattern.name}')">
      <div class="pattern-preview">🎨</div>
      <div class="pattern-name">${pattern.name}</div>
      <div class="pattern-price">+$${pattern.price}</div>
      <div class="pattern-description">${pattern.description}</div>
      <span class="pattern-complexity">Complexity: ${pattern.complexity}</span>
    </div>
  `
    )
    .join('');
}

function renderMeasurements() {
  const container = document.getElementById('measurement-inputs');
  if (!container) return;

  container.innerHTML = appData.size_measurements
    .map(
      (measurement) => `
    <div class="measurement-input">
      <label class="form-label">
        ${measurement.label} ${measurement.required ? '*' : ''}
      </label>
      <input 
        type="number" 
        class="form-control" 
        data-field="${measurement.field}"
        placeholder="Enter ${measurement.unit}"
        ${measurement.required ? 'required' : ''}
        title="${measurement.help}"
      >
      <small class="text-secondary">${measurement.help}</small>
    </div>
  `
    )
    .join('');

  // Add event listeners for measurements
  container.querySelectorAll('input').forEach((input) => {
    input.addEventListener('change', (e) => {
      customization.measurements[e.target.dataset.field] = e.target.value;
      updateCustomPrice();
    });
  });
}

function setupCustomizerNavigation() {
  const nextBtn = document.getElementById('next-step');
  const prevBtn = document.getElementById('prev-step');

  if (nextBtn) {
    nextBtn.addEventListener('click', nextStep);
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', prevStep);
  }

  // Step indicators
  document.querySelectorAll('.step').forEach((step) => {
    step.addEventListener('click', (e) => {
      const stepNum = parseInt(e.target.dataset.step);
      goToStep(stepNum);
    });
  });

  // Style options
  document
    .querySelectorAll(
      'input[name^="choli-style"], input[name^="chaniya-length"], input[name^="dupatta-style"]'
    )
    .forEach((input) => {
      input.addEventListener('change', (e) => {
        const [category, option] = e.target.name.split('-');
        customization.style[e.target.name.replace('-', '')] = e.target.value;
        updateCustomPrice();
      });
    });
}

function selectFabric(fabricName) {
  customization.fabric = fabricName;

  // Update visual selection
  document.querySelectorAll('.fabric-option').forEach((option) => {
    option.classList.remove('selected');
  });
  event.target.closest('.fabric-option').classList.add('selected');

  updateCustomPrice();
}

function selectColor(color) {
  customization.color = color;

  // Update visual selection
  document.querySelectorAll('.color-option').forEach((option) => {
    option.classList.remove('selected');
  });

  if (event && event.target) {
    event.target.closest('.color-option')?.classList.add('selected');
  }

  updateCustomPrice();
}

function selectPattern(patternName) {
  customization.pattern = patternName;

  // Update visual selection
  document.querySelectorAll('.pattern-option').forEach((option) => {
    option.classList.remove('selected');
  });
  event.target.closest('.pattern-option').classList.add('selected');

  updateCustomPrice();
}

function updateCustomPrice() {
  let price = 250; // Base price

  if (customization.fabric) {
    const fabric = appData.fabrics.find((f) => f.name === customization.fabric);
    if (fabric) price += fabric.price;
  }

  if (customization.pattern) {
    const pattern = appData.patterns.find((p) => p.name === customization.pattern);
    if (pattern) price += pattern.price;
  }

  const priceElement = document.getElementById('custom-price');
  if (priceElement) {
    priceElement.textContent = price;
  }
}

function nextStep() {
  if (currentStep < 5) {
    if (validateCurrentStep()) {
      currentStep++;
      updateStepDisplay();
    }
  } else {
    // Add to cart
    addCustomToCart();
  }
}

function prevStep() {
  if (currentStep > 1) {
    currentStep--;
    updateStepDisplay();
  }
}

function goToStep(stepNum) {
  if (stepNum <= currentStep || validateStepsUpTo(stepNum - 1)) {
    currentStep = stepNum;
    updateStepDisplay();
  }
}

function updateStepDisplay() {
  // Update step indicators
  document.querySelectorAll('.step').forEach((step, index) => {
    step.classList.remove('active', 'completed');
    if (index + 1 === currentStep) {
      step.classList.add('active');
    } else if (index + 1 < currentStep) {
      step.classList.add('completed');
    }
  });

  // Update step content
  document.querySelectorAll('.customizer-step').forEach((step, index) => {
    step.classList.remove('active');
    if (index + 1 === currentStep) {
      step.classList.add('active');
    }
  });

  // Update navigation buttons
  const prevBtn = document.getElementById('prev-step');
  const nextBtn = document.getElementById('next-step');

  if (prevBtn) {
    prevBtn.style.display = currentStep > 1 ? 'block' : 'none';
  }

  if (nextBtn) {
    nextBtn.textContent = currentStep === 5 ? 'Add to Cart' : 'Next';
  }
}

function validateCurrentStep() {
  switch (currentStep) {
    case 1:
      if (!customization.fabric) {
        alert('Please select a fabric');
        return false;
      }
      break;
    case 2:
      if (!customization.color) {
        alert('Please select a color');
        return false;
      }
      break;
    case 3:
      if (!customization.pattern) {
        alert('Please select a pattern');
        return false;
      }
      break;
    case 5:
      const requiredMeasurements = appData.size_measurements.filter((m) => m.required);
      for (let measurement of requiredMeasurements) {
        if (!customization.measurements[measurement.field]) {
          alert(`Please enter your ${measurement.label}`);
          return false;
        }
      }
      break;
  }
  return true;
}

function validateStepsUpTo(stepNum) {
  for (let i = 1; i <= stepNum; i++) {
    const originalStep = currentStep;
    currentStep = i;
    if (!validateCurrentStep()) {
      currentStep = originalStep;
      return false;
    }
  }
  currentStep = stepNum + 1;
  return true;
}

function addCustomToCart() {
  if (!validateCurrentStep()) return;

  const customItem = {
    id: 'custom-' + Date.now(),
    name: 'Custom Chaniya Choli',
    price: parseInt(document.getElementById('custom-price').textContent),
    type: 'custom',
    customization: { ...customization },
    quantity: 1,
  };

  cart.push(customItem);
  saveCartToStorage();
  updateCartCount();

  alert('Custom design added to cart!');
  showSection('cart');
}

// Appointments
function renderAppointments() {
  renderAppointmentSlots();
  setupAppointmentForm();
}

function renderAppointmentSlots() {
  const container = document.getElementById('appointment-slots');
  if (!container) return;

  container.innerHTML = appData.appointment_slots
    .map(
      (slot) => `
    <div class="appointment-slot ${slot.available ? '' : 'unavailable'}" 
         onclick="${slot.available ? `selectAppointment('${slot.date}', '${slot.time}', '${slot.type}')` : ''}"
         data-date="${slot.date}" data-time="${slot.time}" data-type="${slot.type}">
      <div class="slot-date">${new Date(slot.date).toLocaleDateString()}</div>
      <div class="slot-time">${slot.time}</div>
      <div class="slot-type">${slot.type}</div>
      ${!slot.available ? '<div class="slot-status">Unavailable</div>' : ''}
    </div>
  `
    )
    .join('');
}

function selectAppointment(date, time, type) {
  selectedAppointment = { date, time, type };

  // Update visual selection
  document.querySelectorAll('.appointment-slot').forEach((slot) => {
    slot.classList.remove('selected');
  });
  event.target.closest('.appointment-slot').classList.add('selected');
}

function setupAppointmentForm() {
  const form = document.getElementById('appointment-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!selectedAppointment) {
        alert('Please select an appointment slot');
        return;
      }

      const formData = new FormData(form);

      // Simulate booking
      alert(
        `Appointment booked successfully!\n\nDate: ${selectedAppointment.date}\nTime: ${selectedAppointment.time}\nType: ${selectedAppointment.type}\n\nConfirmation email sent to your address.`
      );

      form.reset();
      selectedAppointment = null;
      document.querySelectorAll('.appointment-slot').forEach((slot) => {
        slot.classList.remove('selected');
      });
    });
  }
}

// Shopping Cart
function renderCart() {
  updateCartDisplay();
  setupCartActions();
}

function addToCart(productId, quantity = 1) {
  const product = appData.products.find((p) => p.id === productId);
  if (!product) return;

  const existingItem = cart.find((item) => item.id === productId && item.type !== 'custom');

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      ...product,
      quantity: quantity,
      type: 'product',
    });
  }

  saveCartToStorage();
  updateCartCount();
  updateCartDisplay();

  // Show feedback
  const button = event.target;
  const originalText = button.textContent;
  button.textContent = 'Added!';
  button.style.background = '#16A34A';
  setTimeout(() => {
    button.textContent = originalText;
    button.style.background = '';
  }, 2000);
}

function updateCartDisplay() {
  const container = document.getElementById('cart-items');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Your cart is empty</h3>
        <p>Browse our collections and add items to your cart</p>
        <button class="btn btn--primary" onclick="showSection('catalog')">Shop Now</button>
      </div>
    `;
    updateCartTotals();
    return;
  }

  container.innerHTML = cart
    .map(
      (item) => `
    <div class="cart-item">
      <div class="cart-item-image">👗</div>
      <div class="cart-item-details">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-options">
          ${
            item.type === 'custom'
              ? `Custom: ${item.customization.fabric} • ${item.customization.color} • ${item.customization.pattern}`
              : `${item.fabric} • ${item.pattern}`
          }
        </div>
        <div class="cart-item-price">$${item.price}</div>
      </div>
      <div class="cart-item-actions">
        <div class="quantity-controls">
          <button class="quantity-btn" onclick="updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
          <span>${item.quantity}</span>
          <button class="quantity-btn" onclick="updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
        </div>
        <button class="btn btn--outline btn--sm" onclick="removeFromCart('${item.id}')">Remove</button>
      </div>
    </div>
  `
    )
    .join('');

  updateCartTotals();
}

function updateQuantity(itemId, newQuantity) {
  if (newQuantity <= 0) {
    removeFromCart(itemId);
    return;
  }

  const item = cart.find((item) => item.id == itemId);
  if (item) {
    item.quantity = newQuantity;
    saveCartToStorage();
    updateCartCount();
    updateCartDisplay();
  }
}

function removeFromCart(itemId) {
  cart = cart.filter((item) => item.id != itemId);
  saveCartToStorage();
  updateCartCount();
  updateCartDisplay();
}

function updateCartTotals() {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08; // 8% tax
  const total = subtotal + tax;

  const subtotalElement = document.getElementById('cart-subtotal');
  const taxElement = document.getElementById('cart-tax');
  const totalElement = document.getElementById('cart-total');

  if (subtotalElement) subtotalElement.textContent = subtotal.toFixed(2);
  if (taxElement) taxElement.textContent = tax.toFixed(2);
  if (totalElement) totalElement.textContent = total.toFixed(2);
}

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const countElement = document.getElementById('cart-count');
  if (countElement) {
    countElement.textContent = count;
  }
}

function setupCartActions() {
  const checkoutBtn = document.getElementById('checkout-btn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        alert('Your cart is empty');
        return;
      }
      showSection('checkout');
      updateCheckoutDisplay();
    });
  }
}

// Checkout
function renderCheckout() {
  setupPaymentMethods();
  setupCheckoutForm();
}

function setupPaymentMethods() {
  const paymentMethods = document.querySelectorAll('input[name="payment-method"]');
  paymentMethods.forEach((method) => {
    method.addEventListener('change', (e) => {
      const cardDetails = document.getElementById('card-details');
      const zelleDetails = document.getElementById('zelle-details');

      if (e.target.value === 'card') {
        cardDetails.classList.remove('hidden');
        zelleDetails.classList.add('hidden');
      } else {
        cardDetails.classList.add('hidden');
        zelleDetails.classList.remove('hidden');
      }
    });
  });
}

function setupCheckoutForm() {
  const form = document.getElementById('checkout-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      processOrder();
    });
  }
}

function updateCheckoutDisplay() {
  const itemsContainer = document.getElementById('checkout-items');
  const subtotalElement = document.getElementById('checkout-subtotal');
  const taxElement = document.getElementById('checkout-tax');
  const totalElement = document.getElementById('checkout-total');

  if (itemsContainer) {
    itemsContainer.innerHTML = cart
      .map(
        (item) => `
      <div class="summary-item">
        <span>${item.name} × ${item.quantity}</span>
        <span>$${(item.price * item.quantity).toFixed(2)}</span>
      </div>
    `
      )
      .join('');
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  if (subtotalElement) subtotalElement.textContent = subtotal.toFixed(2);
  if (taxElement) taxElement.textContent = tax.toFixed(2);
  if (totalElement) totalElement.textContent = total.toFixed(2);
}

function processOrder() {
  const orderData = {
    id: 'ORD-' + Date.now(),
    items: [...cart],
    total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    tax: cart.reduce((sum, item) => sum + item.price * item.quantity, 0) * 0.08,
    status: 'Processing',
    date: new Date().toISOString(),
  };

  // Save order to local storage (simulate database)
  const orders = JSON.parse(localStorage.getItem('orders') || '[]');
  orders.push(orderData);
  localStorage.setItem('orders', JSON.stringify(orders));

  // Clear cart
  cart = [];
  saveCartToStorage();
  updateCartCount();

  // Show confirmation
  showOrderConfirmation(orderData);
}

function showOrderConfirmation(orderData) {
  const modal = document.getElementById('order-modal');
  const detailsContainer = document.getElementById('order-confirmation-details');

  if (detailsContainer) {
    detailsContainer.innerHTML = `
      <div class="order-summary">
        <p><strong>Order Number:</strong> ${orderData.id}</p>
        <p><strong>Total:</strong> $${(orderData.total + orderData.tax).toFixed(2)}</p>
        <p><strong>Status:</strong> ${orderData.status}</p>
        <p>Expected delivery: 2-3 weeks for custom items, 1 week for ready-made items.</p>
      </div>
    `;
  }

  if (modal) {
    modal.classList.remove('hidden');

    // Setup modal close
    const closeBtn = modal.querySelector('.modal-close');
    const continueBtn = document.getElementById('continue-shopping');

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
        showSection('home');
      });
    }

    if (continueBtn) {
      continueBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
        showSection('home');
      });
    }
  }
}

// Account Management
function renderAccount() {
  setupAccountNavigation();
  renderOrderHistory();
  setupAuthForms();
}

function setupAccountNavigation() {
  const navItems = document.querySelectorAll('.account-nav-item');
  navItems.forEach((item) => {
    item.addEventListener('click', (e) => {
      const tab = e.target.getAttribute('data-tab');
      showAccountTab(tab);

      // Update active nav item
      navItems.forEach((nav) => nav.classList.remove('active'));
      e.target.classList.add('active');
    });
  });
}

function showAccountTab(tabName) {
  const tabs = document.querySelectorAll('.account-tab');
  tabs.forEach((tab) => tab.classList.remove('active'));

  const targetTab = document.getElementById(tabName + '-tab');
  if (targetTab) {
    targetTab.classList.add('active');
  }
}

function renderOrderHistory() {
  const container = document.getElementById('orders-list');
  if (!container) return;

  const orders = JSON.parse(localStorage.getItem('orders') || '[]');

  if (orders.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No orders yet</h3>
        <p>Your order history will appear here</p>
      </div>
    `;
    return;
  }

  container.innerHTML = orders
    .map(
      (order) => `
    <div class="order-item">
      <div class="order-header">
        <div class="order-number">Order #${order.id}</div>
        <div class="order-status processing">${order.status}</div>
      </div>
      <div class="order-details">
        <p><strong>Date:</strong> ${new Date(order.date).toLocaleDateString()}</p>
        <p><strong>Total:</strong> $${(order.total + order.tax).toFixed(2)}</p>
        <p><strong>Items:</strong> ${order.items.length} item(s)</p>
      </div>
    </div>
  `
    )
    .join('');
}

function setupAuthForms() {
  const showRegisterBtn = document.getElementById('show-register');
  const showLoginBtn = document.getElementById('show-login');
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');

  if (showRegisterBtn) {
    showRegisterBtn.addEventListener('click', () => {
      if (loginForm) loginForm.classList.add('hidden');
      if (registerForm) registerForm.classList.remove('hidden');
    });
  }

  if (showLoginBtn) {
    showLoginBtn.addEventListener('click', () => {
      if (registerForm) registerForm.classList.add('hidden');
      if (loginForm) loginForm.classList.remove('hidden');
    });
  }
}

// Utility Functions
function loadCartFromStorage() {
  const savedCart = localStorage.getItem('cart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
  }
}

function saveCartToStorage() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function viewProduct(productId) {
  const product = appData.products.find((p) => p.id === productId);
  if (product) {
    alert(
      `${product.name}\n\nPrice: $${product.price}\nFabric: ${product.fabric}\nPattern: ${product.pattern}\n\n${product.description}\n\nRating: ${product.rating}/5 (${product.reviews} reviews)`
    );
  }
}

// Initialize the application
updateCustomPrice();
