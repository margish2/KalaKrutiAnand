/**
 * Navratri Colors Module
 * Displays and manages Navratri color information
 */

import { API } from '../utils/api.js';

export const Navratri = {
  colors: [],

  /**
   * Initialize Navratri colors
   */
  async init() {
    console.log('🎨 Navratri colors module initializing...');

    try {
      await this.loadColors();
      this.renderToHome();
      console.log('✅ Navratri colors initialized');
    } catch (error) {
      console.error('❌ Navratri colors initialization failed:', error);
    }
  },

  /**
   * Load Navratri colors data
   */
  async loadColors() {
    try {
      const data = await API.getNavratriColors();
      this.colors = data.colors || [];
      console.log(`🌈 Loaded ${this.colors.length} Navratri colors`);
    } catch (error) {
      console.error('Failed to load Navratri colors:', error);
      throw error;
    }
  },

  /**
   * Render colors to home page section
   */
  renderToHome() {
    const grid = document.getElementById('navratri-colors-grid');
    if (!grid) return;

    if (this.colors.length === 0) {
      grid.innerHTML = '<p>Color guide unavailable.</p>';
      return;
    }

    grid.innerHTML = this.colors
      .map(
        (colorInfo) => `
      <div class="navratri-color-card" style="border-top: 4px solid ${colorInfo.color}">
        <div class="color-day">
          <span class="day-number">Day ${colorInfo.day}</span>
          <div class="color-swatch" style="background-color: ${colorInfo.color}"></div>
        </div>
        <h4 class="color-name">${colorInfo.name}</h4>
        <p class="goddess-name">Goddess: ${colorInfo.goddess}</p>
        <p class="color-meaning">${colorInfo.meaning}</p>
        <p class="color-significance">${colorInfo.significance}</p>
      </div>
    `,
      )
      .join('');
  },

  /**
   * Render colors to customizer
   */
  renderToCustomizer() {
    const colorGrid = document.getElementById('customizer-color-options');
    if (!colorGrid) return;

    colorGrid.innerHTML = this.colors
      .map(
        (colorInfo) => `
      <div class="color-option" data-color="${colorInfo.color}" title="${colorInfo.name} - Day ${colorInfo.day}">
        <div class="color-preview" style="background-color: ${colorInfo.color}"></div>
        <span class="color-label">${colorInfo.name}</span>
      </div>
    `,
      )
      .join('');

    // Add click listeners
    colorGrid.querySelectorAll('.color-option').forEach((option) => {
      option.addEventListener('click', () => {
        // Remove active class from all
        colorGrid
          .querySelectorAll('.color-option')
          .forEach((opt) => opt.classList.remove('active'));
        // Add active to clicked
        option.classList.add('active');
      });
    });
  },
};
