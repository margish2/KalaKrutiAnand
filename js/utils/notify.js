/**
 * Notifications Utility
 * Handles toast notifications and alerts
 */

export const Notify = {
  /**
   * Show success notification
   * @param {string} message - Message to display
   */
  success(message) {
    this.show(message, 'success');
  },

  /**
   * Show error notification
   * @param {string} message - Message to display
   */
  error(message) {
    this.show(message, 'error');
  },

  /**
   * Show info notification
   * @param {string} message - Message to display
   */
  info(message) {
    this.show(message, 'info');
  },

  /**
   * Show warning notification
   * @param {string} message - Message to display
   */
  warning(message) {
    this.show(message, 'warning');
  },

  /**
   * Show notification
   * @param {string} message - Message to display
   * @param {string} type - Notification type
   */
  show(message, type = 'info') {
    // TODO: Implement proper toast notification UI
    // For now, use console and alert
    console.log(`[${type.toUpperCase()}] ${message}`);
    
    // You can replace this with a proper toast library
    // or custom notification component
    const notification = document.createElement('div');
    notification.className = `notification notification--${type}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 16px 24px;
      background: ${this.getColor(type)};
      color: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 10000;
      animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => {
        document.body.removeChild(notification);
      }, 300);
    }, 3000);
  },

  /**
   * Get color for notification type
   * @param {string} type - Notification type
   * @returns {string} Color value
   */
  getColor(type) {
    const colors = {
      success: '#10b981',
      error: '#ef4444',
      warning: '#f59e0b',
      info: '#3b82f6'
    };
    return colors[type] || colors.info;
  },

  /**
   * Show confirmation dialog
   * @param {string} message - Confirmation message
   * @returns {Promise<boolean>} User's choice
   */
  confirm(message) {
    // TODO: Implement custom confirmation modal
    return Promise.resolve(window.confirm(message));
  }
};

// Add CSS animation if not exists
if (!document.getElementById('notification-styles')) {
  const style = document.createElement('style');
  style.id = 'notification-styles';
  style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    @keyframes slideOut {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(400px);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);
}
