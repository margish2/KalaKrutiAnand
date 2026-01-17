/**
 * Admin Returns Management - JavaScript
 * Handles return request management in the admin panel
 */

const API_BASE_URL = 'http://localhost:3001/api';

// Global state
let allReturnsData = [];
let filteredReturnsData = [];

// Status colors
const RETURN_STATUS_COLORS = {
  pending: '#ffc107',
  approved: '#17a2b8',
  rejected: '#dc3545',
  shipped: '#6f42c1',
  received: '#20c997',
  refunded: '#28a745',
  cancelled: '#6c757d',
};

// Initialize returns management
function initReturnsSection() {
  console.log('Initializing returns section...');
  loadReturnsData();
  loadReturnsStats();
  setupReturnsEventListeners();
}

// Setup event listeners for returns section
function setupReturnsEventListeners() {
  // Filters
  const statusFilter = document.getElementById('return-status-filter');
  const reasonFilter = document.getElementById('return-reason-filter');
  const refreshBtn = document.getElementById('refresh-returns-btn');

  if (statusFilter) {
    statusFilter.addEventListener('change', applyReturnsFilters);
  }

  if (reasonFilter) {
    reasonFilter.addEventListener('change', applyReturnsFilters);
  }

  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      loadReturnsData();
      loadReturnsStats();
    });
  }

  // Update status form
  const updateStatusForm = document.getElementById('update-status-form');
  if (updateStatusForm) {
    updateStatusForm.addEventListener('submit', handleUpdateStatus);
  }

  // New status select - show/hide tracking number field
  const newStatusSelect = document.getElementById('new-status');
  if (newStatusSelect) {
    newStatusSelect.addEventListener('change', (e) => {
      const trackingGroup = document.getElementById('tracking-number-group');
      if (e.target.value === 'shipped') {
        trackingGroup.style.display = 'block';
      } else {
        trackingGroup.style.display = 'none';
      }
    });
  }

  // Process refund form
  const processRefundForm = document.getElementById('process-refund-form');
  if (processRefundForm) {
    processRefundForm.addEventListener('submit', handleProcessRefund);
  }
}

// Load all returns data
async function loadReturnsData() {
  try {
    const response = await fetch(`${API_BASE_URL}/returns`);
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Failed to load returns');
    }

    allReturnsData = data.returns || [];
    filteredReturnsData = [...allReturnsData];
    displayReturns(filteredReturnsData);
  } catch (error) {
    console.error('Error loading returns:', error);
    showReturnsError(error.message);
  }
}

// Load returns statistics
async function loadReturnsStats() {
  try {
    const response = await fetch(`${API_BASE_URL}/returns/stats/summary`);
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Failed to load stats');
    }

    const stats = data.stats;

    // Update stat cards
    document.getElementById('total-returns').textContent = stats.total || 0;
    document.getElementById('pending-returns').textContent = stats.byStatus.pending || 0;
    document.getElementById('approved-returns').textContent = stats.byStatus.approved || 0;
    document.getElementById('refunded-amount').textContent =
      `₹${stats.totalRefundAmount.toFixed(2)}`;
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}

// Display returns in table
function displayReturns(returns) {
  const tbody = document.getElementById('returns-tbody');

  if (returns.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="no-data">No return requests found</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = returns
    .map(
      (returnReq) => `
    <tr data-return-id="${returnReq.id}">
      <td><strong>${returnReq.rmaNumber}</strong></td>
      <td>${returnReq.orderId}</td>
      <td>${returnReq.userId}</td>
      <td>${formatReason(returnReq.reason)}</td>
      <td>₹${returnReq.refundAmount.toFixed(2)}</td>
      <td>
        <span class="status-badge" style="background-color: ${RETURN_STATUS_COLORS[returnReq.status]}">
          ${returnReq.status}
        </span>
      </td>
      <td>${new Date(returnReq.createdAt).toLocaleDateString()}</td>
      <td class="actions-cell">
        <button class="btn-sm btn-info" onclick="viewReturnDetails(${returnReq.id})">
          👁️ View
        </button>
        ${
          returnReq.status === 'pending'
            ? `
          <button class="btn-sm btn-success" onclick="quickApprove(${returnReq.id})">
            ✅ Approve
          </button>
          <button class="btn-sm btn-danger" onclick="quickReject(${returnReq.id})">
            ❌ Reject
          </button>
        `
            : ''
        }
        ${
          returnReq.status === 'received' && returnReq.refundStatus !== 'completed'
            ? `
          <button class="btn-sm btn-primary" onclick="openProcessRefundModal(${returnReq.id})">
            💰 Refund
          </button>
        `
            : ''
        }
      </td>
    </tr>
  `
    )
    .join('');
}

// Apply filters to returns list
function applyReturnsFilters() {
  const statusFilter = document.getElementById('return-status-filter').value;
  const reasonFilter = document.getElementById('return-reason-filter').value;

  filteredReturnsData = allReturnsData.filter((returnReq) => {
    if (statusFilter && returnReq.status !== statusFilter) return false;
    if (reasonFilter && returnReq.reason !== reasonFilter) return false;
    return true;
  });

  displayReturns(filteredReturnsData);
}

// View return details
async function viewReturnDetails(returnId) {
  try {
    const response = await fetch(`${API_BASE_URL}/returns/${returnId}`);
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Failed to load return details');
    }

    showReturnDetailsModal(data.return);
  } catch (error) {
    console.error('Error loading return details:', error);
    alert('Failed to load return details: ' + error.message);
  }
}

// Show return details modal
function showReturnDetailsModal(returnReq) {
  const modal = document.getElementById('return-details-modal');
  const content = document.getElementById('return-details-content');
  const actions = document.getElementById('return-modal-actions');

  content.innerHTML = `
    <div class="return-details-grid">
      <!-- Basic Info -->
      <div class="details-section">
        <h4>Basic Information</h4>
        <p><strong>RMA Number:</strong> ${returnReq.rmaNumber}</p>
        <p><strong>Order ID:</strong> ${returnReq.orderId}</p>
        <p><strong>User ID:</strong> ${returnReq.userId}</p>
        <p><strong>Status:</strong> 
          <span class="status-badge" style="background-color: ${RETURN_STATUS_COLORS[returnReq.status]}">
            ${returnReq.status}
          </span>
        </p>
        <p><strong>Created:</strong> ${new Date(returnReq.createdAt).toLocaleString()}</p>
        ${returnReq.approvedAt ? `<p><strong>Approved:</strong> ${new Date(returnReq.approvedAt).toLocaleString()}</p>` : ''}
      </div>

      <!-- Return Details -->
      <div class="details-section">
        <h4>Return Details</h4>
        <p><strong>Reason:</strong> ${formatReason(returnReq.reason)}</p>
        ${returnReq.comments ? `<p><strong>Comments:</strong> ${returnReq.comments}</p>` : ''}
        <p><strong>Refund Method:</strong> ${formatRefundMethod(returnReq.refundMethod)}</p>
        <p><strong>Refund Amount:</strong> ₹${returnReq.refundAmount.toFixed(2)}</p>
        <p><strong>Refund Status:</strong> ${returnReq.refundStatus}</p>
        ${returnReq.trackingNumber ? `<p><strong>Tracking Number:</strong> ${returnReq.trackingNumber}</p>` : ''}
      </div>

      <!-- Items -->
      <div class="details-section full-width">
        <h4>Items to Return</h4>
        <table class="items-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Size</th>
              <th>Color</th>
              <th>Quantity</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            ${returnReq.items
              .map(
                (item) => `
              <tr>
                <td>${item.productName}</td>
                <td>${item.size || '-'}</td>
                <td>${item.color || '-'}</td>
                <td>${item.quantity}</td>
                <td>₹${item.price.toFixed(2)}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>

      <!-- Timeline -->
      <div class="details-section full-width">
        <h4>Timeline</h4>
        <div class="timeline">
          ${returnReq.timeline
            .map(
              (event) => `
            <div class="timeline-event">
              <div class="timeline-date">${new Date(event.timestamp).toLocaleString()}</div>
              <div class="timeline-status">${event.status}</div>
              <div class="timeline-message">${event.message}</div>
              <div class="timeline-by">by ${event.by}</div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      ${
        returnReq.adminNotes
          ? `
        <div class="details-section full-width">
          <h4>Admin Notes</h4>
          <p>${returnReq.adminNotes}</p>
        </div>
      `
          : ''
      }
    </div>
  `;

  // Set up action buttons based on status
  actions.innerHTML = '';

  if (returnReq.status === 'pending' || returnReq.status === 'approved') {
    actions.innerHTML += `
      <button class="btn-primary" onclick="openUpdateStatusModal(${returnReq.id}, '${returnReq.status}')">
        Update Status
      </button>
    `;
  }

  if (returnReq.status === 'received' && returnReq.refundStatus !== 'completed') {
    actions.innerHTML += `
      <button class="btn-success" onclick="openProcessRefundModal(${returnReq.id})">
        Process Refund
      </button>
    `;
  }

  actions.innerHTML += `
    <button class="btn-secondary" onclick="closeReturnDetailsModal()">Close</button>
  `;

  modal.style.display = 'flex';
}

// Close return details modal
function closeReturnDetailsModal() {
  document.getElementById('return-details-modal').style.display = 'none';
}

// Open update status modal
function openUpdateStatusModal(returnId, currentStatus) {
  document.getElementById('update-return-id').value = returnId;
  document.getElementById('new-status').value = '';
  document.getElementById('admin-notes').value = '';
  document.getElementById('tracking-number').value = '';
  document.getElementById('tracking-number-group').style.display = 'none';

  document.getElementById('update-status-modal').style.display = 'flex';
  closeReturnDetailsModal();
}

// Close update status modal
function closeUpdateStatusModal() {
  document.getElementById('update-status-modal').style.display = 'none';
}

// Handle update status form submission
async function handleUpdateStatus(e) {
  e.preventDefault();

  const returnId = document.getElementById('update-return-id').value;
  const status = document.getElementById('new-status').value;
  const adminNotes = document.getElementById('admin-notes').value;
  const trackingNumber = document.getElementById('tracking-number').value;

  try {
    const response = await fetch(`${API_BASE_URL}/returns/${returnId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status,
        adminNotes,
        trackingNumber,
      }),
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Failed to update status');
    }

    closeUpdateStatusModal();
    loadReturnsData();
    loadReturnsStats();
    alert('Return status updated successfully!');
  } catch (error) {
    console.error('Error updating status:', error);
    alert('Failed to update status: ' + error.message);
  }
}

// Quick approve return
async function quickApprove(returnId) {
  if (!confirm('Are you sure you want to approve this return request?')) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/returns/${returnId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: 'approved',
        adminNotes: 'Quick approved by admin',
      }),
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Failed to approve return');
    }

    loadReturnsData();
    loadReturnsStats();
    alert('Return approved successfully!');
  } catch (error) {
    console.error('Error approving return:', error);
    alert('Failed to approve return: ' + error.message);
  }
}

// Quick reject return
async function quickReject(returnId) {
  const reason = prompt('Please provide a reason for rejection:');
  if (!reason) return;

  try {
    const response = await fetch(`${API_BASE_URL}/returns/${returnId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: 'rejected',
        adminNotes: reason,
      }),
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Failed to reject return');
    }

    loadReturnsData();
    loadReturnsStats();
    alert('Return rejected successfully!');
  } catch (error) {
    console.error('Error rejecting return:', error);
    alert('Failed to reject return: ' + error.message);
  }
}

// Open process refund modal
async function openProcessRefundModal(returnId) {
  try {
    const response = await fetch(`${API_BASE_URL}/returns/${returnId}`);
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Failed to load return details');
    }

    const returnReq = data.return;

    document.getElementById('refund-return-id').value = returnId;
    document.getElementById('refund-amount').value = returnReq.refundAmount.toFixed(2);
    document.getElementById('refund-display-amount').textContent =
      `₹${returnReq.refundAmount.toFixed(2)}`;
    document.getElementById('refund-display-method').textContent = formatRefundMethod(
      returnReq.refundMethod
    );
    document.getElementById('transaction-id').value = '';

    document.getElementById('process-refund-modal').style.display = 'flex';
    closeReturnDetailsModal();
  } catch (error) {
    console.error('Error loading return for refund:', error);
    alert('Failed to load return details: ' + error.message);
  }
}

// Close process refund modal
function closeProcessRefundModal() {
  document.getElementById('process-refund-modal').style.display = 'none';
}

// Handle process refund form submission
async function handleProcessRefund(e) {
  e.preventDefault();

  const returnId = document.getElementById('refund-return-id').value;
  const refundAmount = parseFloat(document.getElementById('refund-amount').value);
  const transactionId = document.getElementById('transaction-id').value;

  if (!confirm(`Process refund of ₹${refundAmount.toFixed(2)}? This cannot be undone.`)) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/returns/${returnId}/refund`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        refundAmount,
        transactionId,
      }),
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Failed to process refund');
    }

    closeProcessRefundModal();
    loadReturnsData();
    loadReturnsStats();
    alert('Refund processed successfully!');
  } catch (error) {
    console.error('Error processing refund:', error);
    alert('Failed to process refund: ' + error.message);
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
    original_payment: 'Original Payment',
    bank_transfer: 'Bank Transfer',
    store_credit: 'Store Credit',
  };
  return methods[method] || method;
}

// Show error message
function showReturnsError(message) {
  const tbody = document.getElementById('returns-tbody');
  tbody.innerHTML = `
    <tr>
      <td colspan="8" class="error-message">Error: ${message}</td>
    </tr>
  `;
}
