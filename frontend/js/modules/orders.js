/**
 * Orders Module
 * Handles order tracking, order history, and order management
 */

import { API } from '../utils/api.js';
import { Formatter } from '../utils/formatter.js';

export const Orders = {
  currentOrder: null,
  userOrders: [],

  // Initialize orders module
  async init() {
    console.log('📦 Orders module initializing...');

    try {
      this.setupEventListeners();
      console.log('✅ Orders initialized');
    } catch (error) {
      console.error('❌ Orders initialization failed:', error);
    }
  },

  // Set up event listeners
  setupEventListeners() {
    // Track order button
    const trackBtn = document.getElementById('track-order-btn');
    if (trackBtn) {
      trackBtn.addEventListener('click', () => this.showTrackOrderModal());
    }

    // Track order form
    const trackForm = document.getElementById('track-order-form');
    if (trackForm) {
      trackForm.addEventListener('submit', (e) => this.handleTrackOrder(e));
    }

    // View order history button
    const historyBtn = document.getElementById('view-orders-btn');
    if (historyBtn) {
      historyBtn.addEventListener('click', () => this.loadUserOrders());
    }
  },

  // Show track order modal
  showTrackOrderModal() {
    const modal = document.getElementById('track-order-modal');
    if (modal) {
      modal.classList.remove('hidden');

      // Close button handler
      const closeBtn = modal.querySelector('.modal-close');
      if (closeBtn) {
        closeBtn.onclick = () => modal.classList.add('hidden');
      }

      // Click outside to close
      modal.onclick = (e) => {
        if (e.target === modal) {
          modal.classList.add('hidden');
        }
      };
    }
  },

  // Handle track order form submission
  async handleTrackOrder(e) {
    e.preventDefault();

    const orderNumber = document.getElementById('track-order-number').value.trim();
    const email = document.getElementById('track-order-email').value.trim();

    if (!orderNumber || !email) {
      this.showError('Please enter both order number and email');
      return;
    }

    try {
      const order = await API.getOrderByNumber(orderNumber, email);

      this.currentOrder = order;
      this.renderOrderTracking(order);

      // Close modal
      const modal = document.getElementById('track-order-modal');
      if (modal) {
        modal.classList.add('hidden');
      }
    } catch (error) {
      this.showError('Order not found. Please check your order number and email.');
      console.error('Error tracking order:', error);
    }
  },

  // Render order tracking page
  renderOrderTracking(order) {
    const container = document.getElementById('order-tracking-display');
    if (!container) return;

    // Show container and hide other sections
    container.classList.remove('hidden');
    const sections = document.querySelectorAll('.section');
    sections.forEach((s) => s.classList.remove('active'));

    const statusSteps = this.getStatusSteps(order.status);

    container.innerHTML = `
      <div class="container">
        <button class="btn btn--outline" onclick="document.getElementById('order-tracking-display').classList.add('hidden'); document.getElementById('home').classList.add('active');">← Back</button>
        <div class="order-tracking">
          <div class="order-header">
            <h2>Order ${order.orderNumber}</h2>
            <span class="order-status status-${order.status}">${this.formatStatus(order.status)}</span>
          </div>
          
          <div class="order-progress">
            <div class="progress-tracker">
              ${statusSteps
                .map(
                  (step, index) => `
                <div class="progress-step ${step.completed ? 'completed' : ''} ${step.active ? 'active' : ''}">
                  <div class="step-icon">
                    ${step.completed ? '✓' : index + 1}
                  </div>
                  <div class="step-label">${step.label}</div>
                  ${step.date ? `<div class="step-date">${Formatter.formatDate(step.date)}</div>` : ''}
                </div>
                ${index < statusSteps.length - 1 ? '<div class="progress-line"></div>' : ''}
              `
                )
                .join('')}
            </div>
          </div>
          
          ${
            order.trackingNumber
              ? `
            <div class="tracking-info">
              <h3>Shipping Details</h3>
              <div class="tracking-details">
                <div class="detail-item">
                  <span class="label">Tracking Number:</span>
                  <span class="value">${order.trackingNumber}</span>
                </div>
                <div class="detail-item">
                  <span class="label">Carrier:</span>
                  <span class="value">${order.carrier || 'N/A'}</span>
                </div>
                ${
                  order.estimatedDelivery
                    ? `
                  <div class="detail-item">
                    <span class="label">Estimated Delivery:</span>
                    <span class="value">${Formatter.formatDate(order.estimatedDelivery)}</span>
                  </div>
                `
                    : ''
                }
              </div>
            </div>
          `
              : ''
          }
          
          <div class="order-timeline">
            <h3>Order Timeline</h3>
            <div class="timeline">
              ${order.timeline
                .slice()
                .reverse()
                .map(
                  (event) => `
                <div class="timeline-event">
                  <div class="event-time">${Formatter.formatDateTime(event.timestamp)}</div>
                  <div class="event-status">${this.formatStatus(event.status)}</div>
                  <div class="event-message">${event.message}</div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        
        <div class="order-details">
          <h3>Order Details</h3>
          
          <div class="order-items">
            <h4>Items (${order.items.length})</h4>
            ${order.items
              .map(
                (item) => `
              <div class="order-item">
                <div class="item-name">${item.name}</div>
                <div class="item-details">
                  <span>SKU: ${item.sku}</span>
                  <span>Qty: ${item.quantity}</span>
                  <span>₹${Formatter.formatPrice(item.price)}</span>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
          
          <div class="order-summary">
            <div class="summary-row">
              <span>Subtotal:</span>
              <span>₹${Formatter.formatPrice(order.subtotal)}</span>
            </div>
            <div class="summary-row">
              <span>Tax:</span>
              <span>₹${Formatter.formatPrice(order.tax)}</span>
            </div>
            <div class="summary-row">
              <span>Shipping:</span>
              <span>₹${Formatter.formatPrice(order.shippingCost)}</span>
            </div>
            ${
              order.discount > 0
                ? `
              <div class="summary-row discount">
                <span>Discount:</span>
                <span>-₹${Formatter.formatPrice(order.discount)}</span>
              </div>
            `
                : ''
            }
            <div class="summary-row total">
              <span>Total:</span>
              <span>₹${Formatter.formatPrice(order.total)}</span>
            </div>
          </div>
          
          <div class="shipping-address">
            <h4>Shipping Address</h4>
            <div class="address">
              ${order.shippingAddress.name}<br>
              ${order.shippingAddress.address}<br>
              ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}<br>
              ${order.shippingAddress.country}
            </div>
          </div>
          
          ${
            order.canCancel
              ? `
            <button class="btn btn-danger" onclick="Orders.cancelOrder('${order.id}')">
              Cancel Order
            </button>
          `
              : ''
          }
        </div>
      </div>
    `;

    // Scroll to tracking section
    container.scrollIntoView({ behavior: 'smooth' });
  },

  // Get status steps for progress tracker
  getStatusSteps(currentStatus) {
    const allStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
    const currentIndex = allStatuses.indexOf(currentStatus);

    const steps = [
      { label: 'Order Placed', status: 'pending' },
      { label: 'Confirmed', status: 'confirmed' },
      { label: 'Processing', status: 'processing' },
      { label: 'Shipped', status: 'shipped' },
      { label: 'Delivered', status: 'delivered' },
    ];

    return steps.map((step, index) => {
      const stepIndex = allStatuses.indexOf(step.status);
      return {
        ...step,
        completed: stepIndex < currentIndex || currentStatus === step.status,
        active: currentStatus === step.status,
        date: this.getStepDate(step.status),
      };
    });
  },

  // Get date for a specific status from timeline
  getStepDate(status) {
    if (!this.currentOrder) return null;
    const event = this.currentOrder.timeline.find((e) => e.status === status);
    return event ? event.timestamp : null;
  },

  // Load user orders (from account)
  async loadUserOrders(customerId) {
    try {
      const orders = await API.getCustomerOrders(customerId);
      this.userOrders = orders;
      this.renderOrderHistory(orders);
    } catch (error) {
      console.error('Error loading user orders:', error);
      this.showError('Failed to load orders');
    }
  },

  // Render order history
  renderOrderHistory(orders) {
    const container = document.getElementById('order-history-container');
    if (!container) return;

    if (orders.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No Orders Yet</h3>
          <p>You haven't placed any orders yet.</p>
          <button class="btn btn--primary" data-section="catalog">Start Shopping</button>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="orders-list">
        ${orders
          .map(
            (order) => `
          <div class="order-card" data-order-id="${order.id}">
            <div class="order-card-header">
              <div class="order-info">
                <h3>${order.orderNumber}</h3>
                <span class="order-date">${Formatter.formatDate(order.createdAt)}</span>
              </div>
              <span class="order-status status-${order.status}">${this.formatStatus(order.status)}</span>
            </div>
            
            <div class="order-card-body">
              <div class="order-items-preview">
                ${order.items
                  .slice(0, 2)
                  .map(
                    (item) => `
                  <span class="item-name">${item.name}</span>
                `
                  )
                  .join(', ')}
                ${order.items.length > 2 ? `<span>+${order.items.length - 2} more</span>` : ''}
              </div>
              
              <div class="order-total">
                Total: ₹${Formatter.formatPrice(order.total)}
              </div>
            </div>
            
            <div class="order-card-footer">
              <button class="btn btn--outline btn--sm" onclick="Orders.viewOrderDetails('${order.id}')">
                View Details
              </button>
              ${
                order.trackingNumber
                  ? `
                <button class="btn btn--outline btn--sm" onclick="Orders.trackOrder('${order.orderNumber}')">
                  Track Order
                </button>
              `
                  : ''
              }
              ${
                this.canCancel(order)
                  ? `
                <button class="btn btn--danger btn--sm" onclick="Orders.cancelOrder('${order.id}')">
                  Cancel
                </button>
              `
                  : ''
              }
            </div>
          </div>
          `
          )
          .join('')}
        </div>
      </div>
    `;
  },

  // View order details
  async viewOrderDetails(orderId) {
    try {
      const order = await API.getOrder(orderId);
      this.currentOrder = order;
      this.renderOrderTracking(order);
    } catch (error) {
      console.error('Error loading order:', error);
      this.showError('Failed to load order details');
    }
  },

  // Track order by number
  async trackOrder(orderNumber) {
    try {
      const order = await API.getOrderByNumber(orderNumber);
      this.currentOrder = order;
      this.renderOrderTracking(order);
    } catch (error) {
      console.error('Error tracking order:', error);
      this.showError('Failed to track order');
    }
  },

  // Cancel order
  async cancelOrder(orderId) {
    if (!confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    try {
      await API.cancelOrder(orderId, 'Cancelled by customer');

      // Reload order details
      await this.viewOrderDetails(orderId);

      this.showSuccess('Order cancelled successfully');
    } catch (error) {
      console.error('Error cancelling order:', error);
      this.showError('Failed to cancel order: ' + error.message);
    }
  },

  // Check if order can be cancelled
  canCancel(order) {
    return order.status === 'pending' || order.status === 'confirmed';
  },

  // Format status for display
  formatStatus(status) {
    const statusMap = {
      pending: 'Pending',
      confirmed: 'Confirmed',
      processing: 'Processing',
      shipped: 'Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    };
    return statusMap[status] || status;
  },

  // Show error message
  showError(message) {
    // Implement your notification system
    alert(message);
  },

  // Show success message
  showSuccess(message) {
    // Implement your notification system
    alert(message);
  },
};

// Make Orders available globally for onclick handlers
window.Orders = Orders;
