import {
  formatCardNumber,
  formatExpiry,
  validateCardNumber,
  getCardBrand,
  validateExpiry,
  validateCvv,
  generateTestCardNumber,
} from './cardValidation';

describe('Card Validation Utils', () => {
  describe('formatCardNumber', () => {
    it('should format card number with spaces', () => {
      expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
    });

    it('should handle partial card numbers', () => {
      expect(formatCardNumber('4242')).toBe('4242');
      expect(formatCardNumber('424242')).toBe('4242 42');
    });

    it('should remove non-digit characters', () => {
      expect(formatCardNumber('4242-4242-4242-4242')).toBe('4242 4242 4242 4242');
      expect(formatCardNumber('4242 4242 4242 4242')).toBe('4242 4242 4242 4242');
    });
  });

  describe('formatExpiry', () => {
    it('should format expiry with slash', () => {
      expect(formatExpiry('1225')).toBe('12/25');
    });

    it('should handle partial input', () => {
      expect(formatExpiry('1')).toBe('1');
    });
  });

  describe('validateCardNumber', () => {
    it('should validate correct Visa card numbers', () => {
      expect(validateCardNumber('4242424242424242')).toBe(true);
    });

    it('should validate correct Mastercard numbers', () => {
      expect(validateCardNumber('5555555555554444')).toBe(true);
    });

    it('should reject card numbers that are too short', () => {
      expect(validateCardNumber('424242')).toBe(false);
    });

    it('should reject card numbers that are too long', () => {
      expect(validateCardNumber('42424242424242424242')).toBe(false);
    });
  });

  describe('getCardBrand', () => {
    it('should identify Visa cards', () => {
      const result = getCardBrand('4242424242424242');
      expect(result?.brand).toBe('VISA');
    });

    it('should identify Mastercard', () => {
      const result = getCardBrand('5555555555554444');
      expect(result?.brand).toBe('MASTERCARD');
    });

    it('should identify Mastercard starting with 2', () => {
      const result = getCardBrand('2221000010000015');
      expect(result?.brand).toBe('MASTERCARD');
    });

    it('should identify Amex', () => {
      const result = getCardBrand('371449635398431');
      expect(result?.brand).toBe('AMEX');
    });

    it('should identify Discover', () => {
      const result = getCardBrand('6011000991001201');
      expect(result?.brand).toBe('DISCOVER');
    });

    it('should identify Diners', () => {
      const result = getCardBrand('3600000000000009');
      expect(result?.brand).toBe('DINERS');
    });

    it('should return null for unknown brands', () => {
      expect(getCardBrand('1234567890123456')).toBeNull();
    });

    it('should return null for empty card number', () => {
      expect(getCardBrand('')).toBeNull();
    });
  });

  describe('validateExpiry', () => {
    it('should validate future dates', () => {
      const futureYear = (new Date().getFullYear() + 1) % 100;
      expect(validateExpiry('12', String(futureYear))).toBe(true);
    });

    it('should reject past dates', () => {
      expect(validateExpiry('01', '20')).toBe(false);
    });

    it('should reject invalid months', () => {
      expect(validateExpiry('13', '25')).toBe(false);
      expect(validateExpiry('00', '25')).toBe(false);
    });

    it('should accept current month and year', () => {
      const now = new Date();
      const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
      const currentYear = String(now.getFullYear() % 100).padStart(2, '0');
      expect(validateExpiry(currentMonth, currentYear)).toBe(true);
    });

    it('should reject past month in current year', () => {
      const now = new Date();
      const lastMonth = now.getMonth() === 0 ? '12' : String(now.getMonth()).padStart(2, '0');
      const currentYear = String(now.getFullYear() % 100).padStart(2, '0');
      // Only test if we're not in January
      if (now.getMonth() !== 0) {
        expect(validateExpiry(lastMonth, currentYear)).toBe(false);
      }
    });
  });

  describe('validateCvv', () => {
    it('should validate 3-digit CVV', () => {
      expect(validateCvv('123')).toBe(true);
    });

    it('should validate 4-digit CVV', () => {
      expect(validateCvv('1234')).toBe(true);
    });

    it('should reject invalid CVV', () => {
      expect(validateCvv('12')).toBe(false);
      expect(validateCvv('12345')).toBe(false);
      expect(validateCvv('abc')).toBe(false);
    });
  });

  describe('generateTestCardNumber', () => {
    it('should generate valid Visa test card', () => {
      const cardNumber = generateTestCardNumber('VISA');
      expect(validateCardNumber(cardNumber)).toBe(true);
    });

    it('should generate valid Mastercard test card', () => {
      const cardNumber = generateTestCardNumber('MASTERCARD');
      expect(validateCardNumber(cardNumber)).toBe(true);
    });
  });
});
