export const formatCardNumber = (value: string): string => {
  const cleaned = value.replace(/\D/g, '');
  const groups = cleaned.match(/.{1,4}/g);
  return groups ? groups.join(' ') : cleaned;
};

export const formatExpiry = (value: string): string => {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length >= 2) {
    return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
  }
  return cleaned;
};

export const validateCardNumber = (cardNumber: string): boolean => {
  const cleaned = cardNumber.replace(/\D/g, '');
  if (cleaned.length < 13 || cleaned.length > 19) {
    return false;
  }
  
  let sum = 0;
  let isEven = false;
  
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i], 10);
    
    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    
    sum += digit;
    isEven = !isEven;
  }
  
  return sum % 10 === 0;
};

export const getCardBrand = (cardNumber: string): { brand: string; logo: string } | null => {
  const cleaned = cardNumber.replace(/\D/g, '');
  
  if (cleaned.length < 1) {
    return null;
  }

  const firstDigit = cleaned[0];
  const firstTwo = cleaned.substring(0, 2);
  const firstFour = cleaned.substring(0, 4);

  if (firstDigit === '4') {
    return { brand: 'VISA', logo: '' };
  }

  if (firstTwo >= '51' && firstTwo <= '55') {
    return { brand: 'MASTERCARD', logo: '' };
  }

  if (firstTwo >= '22' && firstTwo <= '27') {
    return { brand: 'MASTERCARD', logo: '' };
  }

  if (firstFour === '2221' || firstFour === '2720') {
    return { brand: 'MASTERCARD', logo: '' };
  }

  if (firstTwo === '34' || firstTwo === '37') {
    return { brand: 'AMEX', logo: '' };
  }

  if (firstTwo === '36' || firstTwo === '38') {
    return { brand: 'DINERS', logo: '' };
  }

  if (firstFour === '6011' || firstTwo === '65' || firstFour === '644' || firstFour === '645' || firstFour === '646' || firstFour === '647' || firstFour === '648' || firstFour === '649') {
    return { brand: 'DISCOVER', logo: '' };
  }

  return null;
};

export const validateExpiry = (month: string, year: string): boolean => {
  const monthNum = parseInt(month, 10);
  const yearNum = parseInt(year, 10);
  
  if (monthNum < 1 || monthNum > 12) {
    return false;
  }
  
  const now = new Date();
  const currentYear = now.getFullYear() % 100;
  const currentMonth = now.getMonth() + 1;
  
  if (yearNum < currentYear) {
    return false;
  }
  
  if (yearNum === currentYear && monthNum < currentMonth) {
    return false;
  }
  
  return true;
};

export const validateCvv = (cvv: string): boolean => {
  return /^\d{3,4}$/.test(cvv);
};

export const generateTestCardNumber = (brand: 'VISA' | 'MASTERCARD'): string => {
  if (brand === 'VISA') {
    return '4242424242424242';
  }
  return '5555555555554444';
};
