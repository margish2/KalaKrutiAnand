/**
 * My Returns Page - JavaScript
 * Handles display and tracking of return requests
 */

const API_BASE_URL = 'http://localhost:3001/api';

// Global state
let allReturns = [];
let filteredReturns = [];

// Status colors
const STATUS_COLORS = {
  pending: '#ffc107',
  approved: '#17a2b8',
  rejected: '#dc3545',
  shipped: '#6f42c1',
  received: '#20c997',
  refunded: '#28a745',
  cancelled: '#6c757d',
};

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
  loadUserReturns();
  setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
  // Status filter
  const statusFilter = document.getElementById('statusFilter');
  statusFilter.addEventListener('change', handleFilterChange);

  // Modal close
  const closeModal = document.querySelector('.close-modal');
  if (closeModal) {
    closeModal.addEventListener('click', () => {
      document.getElementById('detailsModal').classList.add('hidden');
    });
  }

  // Close modal on background click
  const modal = document.getElementById('detailsModal');
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.add('hidden');
    }
  });
}

// Load user's return requests
async function loadUserReturns() {
  try {
    // TODO: Get actual user ID from authentication
    const userId = 'USER-001';

    const response = await fetch(`${API_BASE_URL}/returns/user/${userId}`);
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Failed to load returns');
    }

    allReturns = data.returns || [];
    filteredReturns = [...allReturns];

    if (allReturns.length === 0) {
      showEmptyState();
    } else {
      displayReturns(filteredReturns);
    }
  } catch (error) {
    console.error('Error loading returns:', error);
    showError(error.message);
  }
}

// Display returns list
function displayReturns(returns) {
  const returnsList = document.getElementById('returnsList');
  const emptyState = document.getElementById('emptyState');

  if (returns.length === 0) {
    returnsList.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');

  returnsList.innerHTML = returns
    .map(
      (returnReq) => `
    <div class="return-card" data-return-id="${returnReq.id}">
      <div class="return-card-header">
        <div class="return-info">
          <h3 class="rma-number">${returnReq.rmaNumber}</h3>
          <p class="order-reference">Order: ${returnReq.orderId}</p>
          <p class="return-date">
            Requested: ${new Date(returnReq.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div class="return-status">
          <span class="status-badge" style="background-color: ${STATUS_COLORS[returnReq.status]}">
            ${returnReq.status}
          </span>
        </div>
      </div>

      <div class="return-card-body">
        <div class="items-summary">
          <strong>Items:</strong> ${returnReq.items.length} item(s)
        </div>
        <div class="refund-amount">
          <strong>Refund Amount:</strong> ₹${returnReq.refundAmount.toFixed(2)}
        </div>
        <div class="return-reason">
          <strong>Reason:</strong> ${formatReason(returnReq.reason)}
        </div>
      </div>

      <div class="return-card-footer">
        <button 
          class="btn btn-sm btn-outline view-details-btn" 
          data-return-id="${returnReq.id}"
        >
          View Details
        </button>
        ${
          returnReq.status === 'pending'
            ? `
          <button 
            class="btn btn-sm btn-danger cancel-return-btn" 
            data-return-id="${returnReq.id}"
          >
            Cancel Request
          </button>
        `
            : ''
        }
      </div>
    </div>
  `
    )
    .join('');

  // Add event listeners
  document.querySelectorAll('.view-details-btn').forEach((btn) => {
    btn.addEventListener('click', handleViewDetails);
  });

  document.querySelectorAll('.cancel-return-btn').forEach((btn) => {
    btn.addEventListener('click', handleCancelReturn);
  });
}

// Handle filter change
function handleFilterChange(event) {
  const status = event.target.value;

  if (status === '') {
    filteredReturns = [...allReturns];
  } else {
    filteredReturns = allReturns.filter((returnReq) => returnReq.status === status);
  }

  displayReturns(filteredReturns);
}

// Handle view details click
async function handleViewDetails(event) {
  const returnId = event.target.dataset.returnId;

  try {
    const response = await fetch(`${API_BASE_URL}/returns/${returnId}`);
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Failed to load return details');
    }

    showReturnDetails(data.return);
  } catch (error) {
    console.error('Error loading return details:', error);
    showError(error.message);
  }
}

// Show return details modal
function showReturnDetails(returnReq) {
  const modal = document.getElementById('detailsModal');
  const detailsDiv = document.getElementById('returnDetails');

  detailsDiv.innerHTML = `
    <div class="return-details-content">
      <h2>Return Request Details</h2>
      
      <div class="details-section">
        <h3>RMA Information</h3>
        <div class="details-grid">
          <div class="detail-item">
            <span class="detail-label">RMA Number:</span>
            <span class="detail-value">${returnReq.rmaNumber}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Order ID:</span>
            <span class="detail-value">${returnReq.orderId}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Status:</span>
            <span class="status-badge" style="background-color: ${STATUS_COLORS[returnReq.status]}">
              ${returnReq.status}
            </span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Requested:</span>
            <span class="detail-value">${new Date(returnReq.createdAt).toLocaleString()}</span>
          </div>
          ${
            returnReq.approvedAt
              ? `
            <div class="detail-item">
              <span class="detail-label">Approved:</span>
              <span class="detail-value">${new Date(returnReq.approvedAt).toLocaleString()}</span>
            </div>
          `
              : ''
          }
          ${
            returnReq.refundedAt
              ? `
            <div class="detail-item">
              <span class="detail-label">Refunded:</span>
              <span class="detail-value">${new Date(returnReq.refundedAt).toLocaleString()}</span>
            </div>
          `
              : ''
          }
        </div>
      </div>

      <div class="details-section">
        <h3>Return Items</h3>
        <div class="items-table">
          ${returnReq.items
            .map(
              (item) => `
            <div class="item-row">
              <div class="item-name">${item.productName}</div>
              <div class="item-details">
                ${item.size ? `Size: ${item.size} | ` : ''}
                ${item.color ? `Color: ${item.color} | ` : ''}
                Qty: ${item.quantity} | 
                Price: ₹${item.price.toFixed(2)}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="details-section">
        <h3>Return Information</h3>
        <div class="details-grid">
          <div class="detail-item">
            <span class="detail-label">Reason:</span>
            <span class="detail-value">${formatReason(returnReq.reason)}</span>
          </div>
          ${
            returnReq.comments
              ? `
            <div class="detail-item full-width">
              <span class="detail-label">Comments:</span>
              <span class="detail-value">${returnReq.comments}</span>
            </div>
          `
              : ''
          }
          <div class="detail-item">
            <span class="detail-label">Refund Method:</span>
            <span class="detail-value">${formatRefundMethod(returnReq.refundMethod)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Refund Amount:</span>
            <span class="detail-value refund-amount">₹${returnReq.refundAmount.toFixed(2)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Refund Status:</span>
            <span class="detail-value">${returnReq.refundStatus}</span>
          </div>
          ${
            returnReq.trackingNumber
              ? `
            <div class="detail-item">
              <span class="detail-label">Tracking Number:</span>
              <span class="detail-value">${returnReq.trackingNumber}</span>
            </div>
          `
              : ''
          }
          ${
            returnReq.adminNotes
              ? `
            <div class="detail-item full-width">
              <span class="detail-label">Admin Notes:</span>
              <span class="detail-value">${returnReq.adminNotes}</span>
            </div>
          `
              : ''
          }
        </div>
      </div>

      <div class="details-section">
        <h3>Timeline</h3>
        <div class="timeline">
          ${returnReq.timeline
            .map(
              (event) => `
            <div class="timeline-event">
              <div class="timeline-marker"></div>
              <div class="timeline-content">
                <div class="timeline-status">${event.status}</div>
                <div class="timeline-message">${event.message}</div>
                <div class="timeline-meta">
                  ${new Date(event.timestamp).toLocaleString()} • by ${event.by}
                </div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
}

// Handle cancel return click
async function handleCancelReturn(event) {
  const returnId = event.target.dataset.returnId;

  if (!confirm('Are you sure you want to cancel this return request?')) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/returns/${returnId}`, {
      method: 'DELETE',
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Failed to cancel return');
    }

    // Reload returns
    showSuccess('Return request cancelled successfully');
    loadUserReturns();
  } catch (error) {
    console.error('Error cancelling return:', error);
    showError(error.message);
  }
}

// Format return reason
function formatReason(reason) {
  return reason
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Format refund method
function formatRefundMethod(method) {
  const methods = {
    original_payment: 'Original Payment Method',
    bank_transfer: 'Bank Account Transfer',
    store_credit: 'Store Credit',
  };
  return methods[method] || method;
}

// Show empty state
function showEmptyState() {
  const returnsList = document.getElementById('returnsList');
  const emptyState = document.getElementById('emptyState');
  returnsList.innerHTML = '';
  emptyState.classList.remove('hidden');
}

// Show error message
function showError(message) {
  const returnsList = document.getElementById('returnsList');
  returnsList.innerHTML = `
    <div class="alert alert-error">
      ${message}
    </div>
  `;
}

// Show success message
function showSuccess(message) {
  const returnsList = document.getElementById('returnsList');
  const alert = document.createElement('div');
  alert.className = 'alert alert-success';
  alert.textContent = message;
  returnsList.insertBefore(alert, returnsList.firstChild);

  setTimeout(() => {
    alert.remove();
  }, 3000);
}
