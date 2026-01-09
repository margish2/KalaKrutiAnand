/**
 * Newsletter Admin Module
 * Manages newsletter subscribers for admin users
 */

import { Notify } from '../utils/notify.js';

export const NewsletterAdmin = {
  subscribers: [],
  stats: null,
  currentPage: 1,
  limit: 20,

  // Initialize newsletter admin module
  async init() {
    console.log('📧 Newsletter Admin initializing...');
    this.setupEventListeners();
    await this.loadStats();
    await this.loadSubscribers();
    console.log('✅ Newsletter Admin initialized');
  },

  // Setup event listeners
  setupEventListeners() {
    // Refresh button
    const refreshBtn = document.getElementById('newsletter-refresh-btn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => this.refresh());
    }

    // Export button
    const exportBtn = document.getElementById('newsletter-export-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => this.exportSubscribers());
    }

    // Status filter
    const statusFilter = document.getElementById('newsletter-status-filter');
    if (statusFilter) {
      statusFilter.addEventListener('change', () => this.filterByStatus());
    }

    // Pagination buttons
    const prevBtn = document.getElementById('newsletter-prev-page');
    const nextBtn = document.getElementById('newsletter-next-page');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => this.previousPage());
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.nextPage());
    }
  },

  // Load subscriber statistics
  async loadStats() {
    try {
      const response = await fetch('http://localhost:3001/api/newsletter/stats');
      const data = await response.json();

      if (data.success) {
        this.stats = data.stats;
        this.renderStats();
      }
    } catch (error) {
      console.error('Error loading newsletter stats:', error);
      Notify.error('Failed to load newsletter statistics');
    }
  },

  // Load subscribers list
  async loadSubscribers(status = '', page = 1) {
    try {
      const params = new URLSearchParams({
        page: page,
        limit: this.limit,
      });

      if (status) {
        params.append('status', status);
      }

      const response = await fetch(`http://localhost:3001/api/newsletter/subscribers?${params}`);
      const data = await response.json();

      if (data.success) {
        this.subscribers = data.subscribers;
        this.currentPage = data.page;
        this.totalPages = data.totalPages;
        this.renderSubscribers();
        this.updatePagination();
      }
    } catch (error) {
      console.error('Error loading subscribers:', error);
      Notify.error('Failed to load subscribers');
    }
  },

  // Render statistics
  renderStats() {
    if (!this.stats) return;

    const statsContainer = document.getElementById('newsletter-stats');
    if (!statsContainer) return;

    statsContainer.innerHTML = `
      <div class="stat-card">
        <div class="stat-value">${this.stats.total}</div>
        <div class="stat-label">Total Subscribers</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${this.stats.active}</div>
        <div class="stat-label">Active</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${this.stats.unsubscribed}</div>
        <div class="stat-label">Unsubscribed</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">+${this.stats.recentGrowth}</div>
        <div class="stat-label">Last 30 Days</div>
      </div>
    `;
  },

  // Render subscribers table
  renderSubscribers() {
    const tableBody = document.getElementById('newsletter-subscribers-tbody');
    if (!tableBody) return;

    if (this.subscribers.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="4" class="text-center">No subscribers found</td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = this.subscribers
      .map(
        (sub) => `
      <tr>
        <td>${sub.email}</td>
        <td>
          <span class="badge badge--${sub.status === 'active' ? 'success' : 'secondary'}">
            ${sub.status}
          </span>
        </td>
        <td>${new Date(sub.subscribedAt).toLocaleDateString()}</td>
        <td>
          ${sub.unsubscribedAt ? new Date(sub.unsubscribedAt).toLocaleDateString() : 'N/A'}
        </td>
      </tr>
    `
      )
      .join('');
  },

  // Update pagination controls
  updatePagination() {
    const prevBtn = document.getElementById('newsletter-prev-page');
    const nextBtn = document.getElementById('newsletter-next-page');
    const pageInfo = document.getElementById('newsletter-page-info');

    if (prevBtn) {
      prevBtn.disabled = this.currentPage === 1;
    }

    if (nextBtn) {
      nextBtn.disabled = this.currentPage >= this.totalPages;
    }

    if (pageInfo) {
      pageInfo.textContent = `Page ${this.currentPage} of ${this.totalPages}`;
    }
  },

  // Go to previous page
  async previousPage() {
    if (this.currentPage > 1) {
      await this.loadSubscribers('', this.currentPage - 1);
    }
  },

  // Go to next page
  async nextPage() {
    if (this.currentPage < this.totalPages) {
      await this.loadSubscribers('', this.currentPage + 1);
    }
  },

  // Filter by status
  async filterByStatus() {
    const statusFilter = document.getElementById('newsletter-status-filter');
    const status = statusFilter?.value || '';
    await this.loadSubscribers(status, 1);
  },

  // Export subscribers
  async exportSubscribers() {
    try {
      const statusFilter = document.getElementById('newsletter-status-filter');
      const status = statusFilter?.value || '';

      const params = new URLSearchParams();
      if (status) {
        params.append('status', status);
      }
      params.append('format', 'csv');

      const url = `http://localhost:3001/api/newsletter/export?${params}`;
      window.open(url, '_blank');

      Notify.success('Export started. Check your downloads folder.');
    } catch (error) {
      console.error('Error exporting subscribers:', error);
      Notify.error('Failed to export subscribers');
    }
  },

  // Refresh data
  async refresh() {
    await this.loadStats();
    await this.loadSubscribers();
    Notify.success('Data refreshed');
  },
};

export default NewsletterAdmin;
