/**
 * @vitest-environment happy-dom
 */

import { describe, it, expect } from 'vitest';
import { Formatter } from '../frontend/js/utils/formatter.js';

describe('Formatter', () => {
  describe('currency', () => {
    it('should format USD currency correctly', () => {
      expect(Formatter.currency(100)).toBe('$100.00');
      expect(Formatter.currency(99.99, 'USD')).toBe('$99.99');
    });

    it('should format INR currency correctly', () => {
      expect(Formatter.currency(100, 'INR')).toBe('₹100.00');
    });

    it('should format GBP currency correctly', () => {
      expect(Formatter.currency(50.5, 'GBP')).toBe('£50.50');
    });

    it('should format EUR currency correctly', () => {
      expect(Formatter.currency(75.25, 'EUR')).toBe('€75.25');
    });

    it('should default to USD for unknown currency', () => {
      expect(Formatter.currency(100, 'JPY')).toBe('$100.00');
    });

    it('should handle zero amount', () => {
      expect(Formatter.currency(0)).toBe('$0.00');
    });
  });

  describe('date', () => {
    it('should format date with short format', () => {
      const result = Formatter.date('2023-01-15T12:00:00');
      expect(result).toMatch(/01\/1[45]\/2023/);
    });

    it('should format date with long format', () => {
      const result = Formatter.date('2023-01-15T12:00:00', 'long');
      expect(result).toContain('January');
      expect(result).toMatch(/1[45]/);
      expect(result).toContain('2023');
    });

    it('should format date with time format', () => {
      const result = Formatter.date('2023-01-15T14:30:00', 'time');
      expect(result).toMatch(/\d{2}:\d{2}/);
    });

    it('should handle invalid date', () => {
      expect(Formatter.date('invalid')).toBe('Invalid Date');
    });

    it('should handle Date object', () => {
      const date = new Date('2023-01-15T12:00:00');
      const result = Formatter.date(date);
      expect(result).toMatch(/01\/1[45]\/2023/);
    });
  });

  describe('phone', () => {
    it('should format 10-digit phone number', () => {
      expect(Formatter.phone('1234567890')).toBe('(123) 456-7890');
    });

    it('should format phone with existing formatting', () => {
      expect(Formatter.phone('(123) 456-7890')).toBe('(123) 456-7890');
    });

    it('should handle phone with extra characters', () => {
      expect(Formatter.phone('123-456-7890')).toBe('(123) 456-7890');
    });

    it('should return original if not 10 digits', () => {
      expect(Formatter.phone('12345')).toBe('12345');
      expect(Formatter.phone('123456789012')).toBe('123456789012');
    });
  });

  describe('truncate', () => {
    it('should truncate long text', () => {
      const text = 'a'.repeat(150);
      const result = Formatter.truncate(text);
      expect(result).toBe('a'.repeat(100) + '...');
    });

    it('should not truncate short text', () => {
      const text = 'Short text';
      expect(Formatter.truncate(text)).toBe(text);
    });

    it('should use custom length', () => {
      const text = 'a'.repeat(50);
      const result = Formatter.truncate(text, 20);
      expect(result).toBe('a'.repeat(20) + '...');
    });

    it('should handle text at exact length', () => {
      const text = 'a'.repeat(100);
      expect(Formatter.truncate(text, 100)).toBe(text);
    });
  });

  describe('fileSize', () => {
    it('should format bytes', () => {
      expect(Formatter.fileSize(500)).toBe('500 Bytes');
    });

    it('should format kilobytes', () => {
      expect(Formatter.fileSize(1024)).toBe('1 KB');
      expect(Formatter.fileSize(1536)).toBe('1.5 KB');
    });

    it('should format megabytes', () => {
      expect(Formatter.fileSize(1048576)).toBe('1 MB');
      expect(Formatter.fileSize(5242880)).toBe('5 MB');
    });

    it('should format gigabytes', () => {
      expect(Formatter.fileSize(1073741824)).toBe('1 GB');
    });

    it('should handle zero bytes', () => {
      expect(Formatter.fileSize(0)).toBe('0 Bytes');
    });
  });

  describe('capitalize', () => {
    it('should capitalize first letter', () => {
      expect(Formatter.capitalize('hello')).toBe('Hello');
    });

    it('should lowercase rest of string', () => {
      expect(Formatter.capitalize('HELLO')).toBe('Hello');
      expect(Formatter.capitalize('hELLO')).toBe('Hello');
    });

    it('should handle single character', () => {
      expect(Formatter.capitalize('a')).toBe('A');
    });

    it('should handle empty string', () => {
      expect(Formatter.capitalize('')).toBe('');
    });
  });

  describe('stars', () => {
    it('should format 5-star rating', () => {
      const result = Formatter.stars(5);
      expect(result).toBe('⭐⭐⭐⭐⭐');
    });

    it('should format 3-star rating', () => {
      const result = Formatter.stars(3);
      expect(result).toBe('⭐⭐⭐☆☆');
    });

    it('should format 0-star rating', () => {
      const result = Formatter.stars(0);
      expect(result).toBe('☆☆☆☆☆');
    });

    it('should round decimal ratings', () => {
      expect(Formatter.stars(3.4)).toBe('⭐⭐⭐☆☆');
      expect(Formatter.stars(3.6)).toBe('⭐⭐⭐⭐☆');
    });
  });

  describe('orderId', () => {
    it('should format order ID with hash and uppercase', () => {
      expect(Formatter.orderId('abc123')).toBe('#ABC123');
    });

    it('should handle already uppercase ID', () => {
      expect(Formatter.orderId('ABC123')).toBe('#ABC123');
    });

    it('should handle numeric ID', () => {
      expect(Formatter.orderId('12345')).toBe('#12345');
    });
  });

  describe('formatDate', () => {
    it('should format date string', () => {
      const result = Formatter.formatDate('2023-01-15T12:00:00');
      expect(result).toContain('Jan');
      expect(result).toMatch(/1[45]/);
      expect(result).toContain('2023');
    });

    it('should handle null or undefined', () => {
      expect(Formatter.formatDate(null)).toBe('N/A');
      expect(Formatter.formatDate(undefined)).toBe('N/A');
      expect(Formatter.formatDate('')).toBe('N/A');
    });

    it('should format ISO date string', () => {
      const result = Formatter.formatDate('2023-12-25T10:30:00Z');
      expect(result).toContain('Dec');
      expect(result).toContain('2023');
    });
  });

  describe('formatDateTime', () => {
    it('should format date and time', () => {
      const result = Formatter.formatDateTime('2023-01-15T14:30:00');
      expect(result).toContain('Jan');
      expect(result).toContain('15');
      expect(result).toContain('2023');
      expect(result).toMatch(/\d{2}:\d{2}/);
    });

    it('should handle null or undefined', () => {
      expect(Formatter.formatDateTime(null)).toBe('N/A');
      expect(Formatter.formatDateTime(undefined)).toBe('N/A');
      expect(Formatter.formatDateTime('')).toBe('N/A');
    });
  });

  describe('formatPrice', () => {
    it('should format price with locale', () => {
      const result = Formatter.formatPrice(1000);
      expect(result).toContain('1');
      expect(result).toContain('000');
    });

    it('should format decimal price', () => {
      const result = Formatter.formatPrice(99.99);
      expect(result).toMatch(/99|100/);
    });

    it('should handle zero price', () => {
      const result = Formatter.formatPrice(0);
      expect(result).toBe('0');
    });

    it('should format large numbers with commas', () => {
      const result = Formatter.formatPrice(1000000);
      expect(result).toContain(',');
    });
  });
});
