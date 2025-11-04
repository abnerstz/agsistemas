import { describe, it, expect } from 'vitest';
import { formatDate, formatCurrency, formatPhone } from './utils';

describe('Utils', () => {
  describe('formatDate', () => {
    it('should format date correctly', () => {
      const date = new Date('2024-01-15');
      const result = formatDate(date);
      expect(result).toMatch(/15\/01\/2024/);
    });

    it('should format string date correctly', () => {
      const result = formatDate('2024-01-15');
      expect(result).toMatch(/15\/01\/2024/);
    });
  });

  describe('formatCurrency', () => {
    it('should format currency correctly', () => {
      const result = formatCurrency(1000);
      expect(result).toBe('R$ 1.000,00');
    });

    it('should format decimal values correctly', () => {
      const result = formatCurrency(1234.56);
      expect(result).toBe('R$ 1.234,56');
    });
  });

  describe('formatPhone', () => {
    it('should format 11-digit phone correctly', () => {
      const result = formatPhone('11987654321');
      expect(result).toBe('(11) 98765-4321');
    });

    it('should return original if format is invalid', () => {
      const result = formatPhone('123');
      expect(result).toBe('123');
    });
  });
});

