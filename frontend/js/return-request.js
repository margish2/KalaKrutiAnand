/**
 * Return Request Form - JavaScript
 * Handles return request form submission and validation
 */

const API_BASE_URL = 'http://localhost:3001/api';

// Global state
let currentOrder = null;
let selectedItems = [];
let uploadedPhotos = [];

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const orderId = urlParams.get('orderId');

  if (!orderId) {
    showError('No order ID provided. Please select an order from your orders page.');
    setTimeout(() => {
      window.location.href = 'my-orders.html';
    }, 3000);
    return;
  }

  loadOrderDetails(orderId);
  setupEventListeners();
});

// Load order details

async function loadOrderDetails(orderId) {
  try {
    const response = await fetch(`${API_BASE_URL}/orders/${orderId}`);
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Failed to load order details');
    }

    currentOrder = data.order;
    displayOrderInfo(currentOrder);
    displayOrderItems(currentOrder.items);
  } catch (error) {
    console.error('Error loading order:', error);
    showError(error.message);
  }
}

// Display order information
function displayOrderInfo(order) {
  const orderInfoDiv = document.getElementById('orderInfo');
  orderInfoDiv.innerHTML = `
    <div class="order-summary">
      <div class="order-field">
        <span class="field-label" data-i18n="orders.orderNumber">Order Number:</span>
        <span class="field-value">${order.id || order.orderNumber}</span>
      </div>
      <div class="order-field">
        <span class="field-label" data-i18n="orders.orderDate">Order Date:</span>
        <span class="field-value">${new Date(order.createdAt).toLocaleDateString()}</span>
      </div>
      <div class="order-field">
        <span class="field-label" data-i18n="orders.total">Total:</span>
        <span class="field-value">₹${order.total?.toFixed(2) || '0.00'}</span>
      </div>
      <div class="order-field">
        <span class="field-label" data-i18n="orders.status">Status:</span>
        <span class="field-value order-status">${order.status}</span>
      </div>
    </div>
  `;
}

// Display order items for selection
function displayOrderItems(items) {
  const itemsList = document.getElementById('orderItemsList');

  if (!items || items.length === 0) {
    itemsList.innerHTML = '<p class="no-items">No items found in this order.</p>';
    return;
  }

  itemsList.innerHTML = items
    .map(
      (item, index) => `
    <div class="item-card">
      <label class="item-checkbox">
        <input 
          type="checkbox" 
          class="item-select" 
          data-index="${index}"
          data-product-id="${item.productId || item.id}"
          data-product-name="${item.name}"
          data-quantity="${item.quantity}"
          data-price="${item.price}"
          data-size="${item.size || ''}"
          data-color="${item.color || ''}"
        />
        <div class="item-details">
          <div class="item-image">
            <img src="${item.image || '../images/placeholder.jpg'}" alt="${item.name}" />
          </div>
          <div class="item-info">
            <h3>${item.name}</h3>
            ${item.size ? `<p class="item-attr"><strong>Size:</strong> ${item.size}</p>` : ''}
            ${item.color ? `<p class="item-attr"><strong>Color:</strong> ${item.color}</p>` : ''}
            <p class="item-quantity"><strong>Quantity:</strong> ${item.quantity}</p>
            <p class="item-price"><strong>Price:</strong> ₹${item.price?.toFixed(2)}</p>
          </div>
        </div>
      </label>
      
      <div class="quantity-selector hidden" id="qtySelector-${index}">
        <label>Return Quantity:</label>
        <input 
          type="number" 
          min="1" 
          max="${item.quantity}" 
          value="${item.quantity}"
          class="return-quantity"
          data-index="${index}"
        />
      </div>
    </div>
  `
    )
    .join('');

  // Add event listeners for item selection
  document.querySelectorAll('.item-select').forEach((checkbox) => {
    checkbox.addEventListener('change', handleItemSelection);
  });
}

// Handle item selection
function handleItemSelection(event) {
  const checkbox = event.target;
  const index = checkbox.dataset.index;
  const qtySelector = document.getElementById(`qtySelector-${index}`);

  if (checkbox.checked) {
    qtySelector.classList.remove('hidden');
    addSelectedItem(checkbox);
  } else {
    qtySelector.classList.add('hidden');
    removeSelectedItem(checkbox.dataset.productId);
  }
}

/**
 * Add item to selected items
 */
function addSelectedItem(checkbox) {
  const item = {
    productId: checkbox.dataset.productId,
    productName: checkbox.dataset.productName,
    quantity: parseInt(checkbox.dataset.quantity),
    price: parseFloat(checkbox.dataset.price),
    size: checkbox.dataset.size,
    color: checkbox.dataset.color,
  };

  selectedItems.push(item);
}

// Remove item from selected items
function removeSelectedItem(productId) {
  selectedItems = selectedItems.filter((item) => item.productId !== productId);
}

// Setup event listeners
function setupEventListeners() {
  // Form submission
  const form = document.getElementById('returnRequestForm');
  form.addEventListener('submit', handleFormSubmit);

  // Refund method radio buttons
  const refundMethodRadios = document.querySelectorAll('input[name="refundMethod"]');
  refundMethodRadios.forEach((radio) => {
    radio.addEventListener('change', handleRefundMethodChange);
  });

  // Photo upload
  const photoInput = document.getElementById('returnPhotos');
  photoInput.addEventListener('change', handlePhotoUpload);

  // Modal close
  const closeModal = document.querySelector('.close-modal');
  if (closeModal) {
    closeModal.addEventListener('click', () => {
      document.getElementById('successModal').classList.add('hidden');
    });
  }

  // Return quantity inputs
  document.addEventListener('change', (e) => {
    if (e.target.classList.contains('return-quantity')) {
      const index = e.target.dataset.index;
      const checkbox = document.querySelector(`.item-select[data-index="${index}"]`);
      const item = selectedItems.find((item) => item.productId === checkbox.dataset.productId);
      if (item) {
        item.quantity = parseInt(e.target.value);
      }
    }
  });
}

// Handle refund method change
function handleRefundMethodChange(event) {
  const bankDetailsSection = document.getElementById('bankDetailsSection');
  if (event.target.value === 'bank_transfer') {
    bankDetailsSection.classList.remove('hidden');
    // Make bank fields required
    bankDetailsSection.querySelectorAll('input').forEach((input) => {
      if (input.id !== 'bankName') {
        input.required = true;
      }
    });
  } else {
    bankDetailsSection.classList.add('hidden');
    // Remove required attribute
    bankDetailsSection.querySelectorAll('input').forEach((input) => {
      input.required = false;
    });
  }
}

// Handle photo upload
function handlePhotoUpload(event) {
  const files = Array.from(event.target.files);
  const previewDiv = document.getElementById('photoPreview');

  if (files.length > 5) {
    showError('Maximum 5 photos allowed');
    event.target.value = '';
    return;
  }

  previewDiv.innerHTML = '';
  uploadedPhotos = [];

  files.forEach((file, index) => {
    if (!file.type.startsWith('image/')) {
      showError(`File ${file.name} is not an image`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const imgDiv = document.createElement('div');
      imgDiv.className = 'photo-preview-item';
      imgDiv.innerHTML = `
        <img src="${e.target.result}" alt="Photo ${index + 1}" />
        <button type="button" class="remove-photo" data-index="${index}">×</button>
      `;
      previewDiv.appendChild(imgDiv);

      uploadedPhotos.push({
        file: file,
        dataUrl: e.target.result,
      });
    };
    reader.readAsDataURL(file);
  });

  // Add event listeners for remove buttons
  setTimeout(() => {
    document.querySelectorAll('.remove-photo').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const index = parseInt(e.target.dataset.index);
        uploadedPhotos.splice(index, 1);
        e.target.closest('.photo-preview-item').remove();
      });
    });
  }, 100);
}

// Handle form submission
async function handleFormSubmit(event) {
  event.preventDefault();

  // Validation
  if (selectedItems.length === 0) {
    showError('Please select at least one item to return');
    return;
  }

  const reason = document.getElementById('returnReason').value;
  if (!reason) {
    showError('Please select a return reason');
    return;
  }

  const termsAccepted = document.getElementById('termsAccepted').checked;
  if (!termsAccepted) {
    showError('Please accept the terms and conditions');
    return;
  }

  // Collect form data
  const formData = {
    orderId: currentOrder.id || currentOrder.orderNumber,
    userId: currentOrder.userId || 'USER-001', // TODO: Get from auth
    items: selectedItems,
    reason: reason,
    comments: document.getElementById('returnComments').value,
    refundMethod: document.querySelector('input[name="refundMethod"]:checked').value,
  };

  // Add bank details if bank transfer is selected
  if (formData.refundMethod === 'bank_transfer') {
    formData.bankDetails = {
      accountHolderName: document.getElementById('accountHolderName').value,
      accountNumber: document.getElementById('accountNumber').value,
      ifscCode: document.getElementById('ifscCode').value,
      bankName: document.getElementById('bankName').value,
    };
  }

  // Submit return request
  try {
    const submitBtn = document.getElementById('submitReturnBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    const response = await fetch(`${API_BASE_URL}/returns`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Failed to submit return request');
    }

    // Show success modal
    showSuccessModal(data.return.rmaNumber);

    // TODO: Upload photos if any
    if (uploadedPhotos.length > 0) {
      await uploadPhotos(data.return.id);
    }
  } catch (error) {
    console.error('Error submitting return:', error);
    showError(error.message);
    const submitBtn = document.getElementById('submitReturnBtn');
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Return Request';
  }
}

// Upload photos for return request
async function uploadPhotos(returnId) {
  // TODO: Implement photo upload to server
  console.log('Uploading photos for return:', returnId);
  console.log('Photos:', uploadedPhotos);
}

// Show success modal
function showSuccessModal(rmaNumber) {
  const modal = document.getElementById('successModal');
  const rmaNumberSpan = document.getElementById('rmaNumber');
  rmaNumberSpan.textContent = rmaNumber;
  modal.classList.remove('hidden');
}

// Show error message
function showError(message) {
  // Create or update error alert
  let errorAlert = document.querySelector('.alert-error');
  if (!errorAlert) {
    errorAlert = document.createElement('div');
    errorAlert.className = 'alert alert-error';
    const container = document.querySelector('.return-request-container .container');
    container.insertBefore(errorAlert, container.firstChild);
  }
  errorAlert.textContent = message;
  errorAlert.style.display = 'block';

  // Auto-hide after 5 seconds
  setTimeout(() => {
    errorAlert.style.display = 'none';
  }, 5000);
}
