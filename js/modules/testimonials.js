/**
 * Testimonials Module
 * Handles customer testimonials display
 */

import { API } from '../utils/api.js';
import { Formatter } from '../utils/formatter.js';

export const Testimonials = {
  testimonials: [],

  /**
   * Initialize testimonials
   */
  async init() {
    console.log('⭐ Testimonials module initializing...');

    try {
      await this.loadTestimonials();
      this.render();
      console.log('✅ Testimonials initialized');
    } catch (error) {
      console.error('❌ Testimonials initialization failed:', error);
    }
  },

  /**
   * Load testimonials from data source
   */
  async loadTestimonials() {
    try {
      const data = await API.getTestimonials();
      this.testimonials = data.testimonials || [];
      console.log(`📝 Loaded ${this.testimonials.length} testimonials`);
    } catch (error) {
      console.error('Failed to load testimonials:', error);
      throw error;
    }
  },

  /**
   * Render testimonials to grid
   */
  render() {
    const grid = document.getElementById('testimonials-grid');
    if (!grid) return;

    if (this.testimonials.length === 0) {
      grid.innerHTML = '<p>No testimonials available.</p>';
      return;
    }

    // Show only verified testimonials on homepage (first 6)
    const displayTestimonials = this.testimonials
      .filter((t) => t.verified)
      .slice(0, 6);

    grid.innerHTML = displayTestimonials
      .map(
        (testimonial) => `
      <div class="testimonial-card">
        <div class="testimonial-header">
          <div class="testimonial-author">
            <div class="author-avatar">${testimonial.name.charAt(0)}</div>
            <div class="author-info">
              <h4>${testimonial.name}</h4>
              <p class="author-location">${testimonial.location}</p>
            </div>
          </div>
          <div class="testimonial-rating">
            ${'★'.repeat(testimonial.rating)}${'☆'.repeat(5 - testimonial.rating)}
          </div>
        </div>
        <div class="testimonial-text">
          <p>"${testimonial.text}"</p>
        </div>
        <div class="testimonial-footer">
          <span class="testimonial-date">${Formatter.date(testimonial.date)}</span>
          ${testimonial.verified ? '<span class="badge verified">✓ Verified</span>' : ''}
        </div>
      </div>
    `,
      )
      .join('');
  },
};
