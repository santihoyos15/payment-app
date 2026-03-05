import { describe, it, expect } from 'vitest';
import { formatCurrency, formatDate } from './format';

describe('Format Utilities', () => {
  describe('formatCurrency', () => {
    it('should format COP currency', () => {
      const result = formatCurrency(100000);
      expect(result).toContain('100.000');
    });

    it('should handle zero', () => {
      const result = formatCurrency(0);
      expect(result).toContain('0');
    });

    it('should handle large amounts', () => {
      const result = formatCurrency(1000000);
      expect(result).toContain('1.000.000');
    });
  });

  describe('formatDate', () => {
    it('should format date string', () => {
      const date = '2024-01-15T10:30:00.000Z';
      const result = formatDate(date);
      expect(result).toContain('2024');
    });

    it('should handle date object', () => {
      const date = new Date('2024-01-15T10:30:00.000Z');
      const result = formatDate(date.toISOString());
      expect(result).toBeDefined();
    });
  });
});
