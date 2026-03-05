import { describe, it, expect } from 'vitest';
import checkoutReducer, {
  selectProduct,
  setQuantity,
  setCustomerInfo,
  setCardInfo,
  setDeliveryInfo,
  setStep,
  nextStep,
  prevStep,
  setProcessing,
  setTransactionResult,
  setError,
  resetCheckout,
  clearSensitiveData,
} from '../store/checkoutSlice';
import type { CheckoutState, Product, PaymentResult } from '../types';

describe('Checkout Slice', () => {
  const initialState: CheckoutState = {
    selectedProduct: null,
    quantity: 1,
    customerInfo: {
      name: '',
      email: '',
      phone: '',
      document: '',
    },
    cardInfo: {
      number: '',
      expMonth: '',
      expYear: '',
      cvv: '',
      holder: '',
    },
    deliveryInfo: {
      address: '',
      city: '',
      department: '',
      notes: '',
    },
    currentStep: 0,
    isProcessing: false,
    lastTransactionResult: null,
    error: null,
  };

  const mockProduct: Product = {
    id: '1',
    name: 'Test Product',
    description: 'Test',
    price: 100000,
    stock: 10,
    imageUrl: 'http://test.com/img.jpg',
    deliveryFee: 10000,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  };

  describe('selectProduct', () => {
    it('should set selected product', () => {
      const state = checkoutReducer(initialState, selectProduct(mockProduct));
      expect(state.selectedProduct).toEqual(mockProduct);
    });
  });

  describe('setQuantity', () => {
    it('should set quantity', () => {
      const state = checkoutReducer(initialState, setQuantity(5));
      expect(state.quantity).toBe(5);
    });
  });

  describe('setCustomerInfo', () => {
    it('should set customer name', () => {
      const state = checkoutReducer(
        initialState,
        setCustomerInfo({ name: 'John Doe' })
      );
      expect(state.customerInfo.name).toBe('John Doe');
    });

    it('should set customer email', () => {
      const state = checkoutReducer(
        initialState,
        setCustomerInfo({ email: 'john@test.com' })
      );
      expect(state.customerInfo.email).toBe('john@test.com');
    });
  });

  describe('setCardInfo', () => {
    it('should set card number', () => {
      const state = checkoutReducer(
        initialState,
        setCardInfo({ number: '4242424242424242' })
      );
      expect(state.cardInfo.number).toBe('4242424242424242');
    });
  });

  describe('setDeliveryInfo', () => {
    it('should set delivery address', () => {
      const state = checkoutReducer(
        initialState,
        setDeliveryInfo({ address: 'Test Address' })
      );
      expect(state.deliveryInfo.address).toBe('Test Address');
    });
  });

  describe('step navigation', () => {
    it('should set step', () => {
      const state = checkoutReducer(initialState, setStep(2));
      expect(state.currentStep).toBe(2);
    });

    it('should go to next step', () => {
      const state = checkoutReducer(initialState, nextStep());
      expect(state.currentStep).toBe(1);
    });

    it('should go to previous step', () => {
      const stateWithStep = { ...initialState, currentStep: 2 };
      const state = checkoutReducer(stateWithStep, prevStep());
      expect(state.currentStep).toBe(1);
    });

    it('should not go below step 0', () => {
      const state = checkoutReducer(initialState, prevStep());
      expect(state.currentStep).toBe(0);
    });
  });

  describe('processing state', () => {
    it('should set processing', () => {
      const state = checkoutReducer(initialState, setProcessing(true));
      expect(state.isProcessing).toBe(true);
    });
  });

  describe('transaction result', () => {
    it('should set transaction result', () => {
      const mockResult: PaymentResult = {
        transaction: {
          id: '1',
          reference: 'PAY-123',
          customerId: '1',
          productId: '1',
          quantity: 1,
          amount: 100000,
          baseFee: 2000,
          deliveryFee: 10000,
          totalAmount: 112000,
          status: 'APPROVED',
          createdAt: '2024-01-01',
        },
        delivery: {
          id: '1',
          address: 'Test',
          city: 'Test',
          department: 'Test',
          status: 'pending',
          customerId: '1',
          transactionId: '1',
        },
      };

      const state = checkoutReducer(initialState, setTransactionResult(mockResult));
      expect(state.lastTransactionResult).toEqual(mockResult);
    });

    it('should set error', () => {
      const state = checkoutReducer(initialState, setError('Test error'));
      expect(state.error).toBe('Test error');
    });
  });

  describe('reset', () => {
    it('should reset checkout state', () => {
      const modifiedState = {
        ...initialState,
        currentStep: 2,
        quantity: 5,
        customerInfo: { ...initialState.customerInfo, name: 'John' },
      };

      const state = checkoutReducer(modifiedState, resetCheckout());
      expect(state.currentStep).toBe(0);
      expect(state.quantity).toBe(1);
      expect(state.customerInfo.name).toBe('');
    });
  });

  describe('clearSensitiveData', () => {
    it('should clear card info', () => {
      const stateWithCard = {
        ...initialState,
        cardInfo: {
          number: '4242424242424242',
          expMonth: '12',
          expYear: '25',
          cvv: '123',
          holder: 'John',
        },
      };

      const state = checkoutReducer(stateWithCard, clearSensitiveData());
      expect(state.cardInfo.number).toBe('');
      expect(state.cardInfo.cvv).toBe('');
    });
  });
});
