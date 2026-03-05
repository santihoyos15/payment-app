import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Product, PaymentResult, CheckoutState } from '../types';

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

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState,
  reducers: {
    selectProduct: (state, action: PayloadAction<Product>) => {
      state.selectedProduct = action.payload;
    },
    setQuantity: (state, action: PayloadAction<number>) => {
      state.quantity = action.payload;
    },
    setCustomerInfo: (state, action: PayloadAction<Partial<CheckoutState['customerInfo']>>) => {
      state.customerInfo = { ...state.customerInfo, ...action.payload };
    },
    setCardInfo: (state, action: PayloadAction<Partial<CheckoutState['cardInfo']>>) => {
      state.cardInfo = { ...state.cardInfo, ...action.payload };
    },
    setDeliveryInfo: (state, action: PayloadAction<Partial<CheckoutState['deliveryInfo']>>) => {
      state.deliveryInfo = { ...state.deliveryInfo, ...action.payload };
    },
    setStep: (state, action: PayloadAction<number>) => {
      state.currentStep = action.payload;
    },
    nextStep: (state) => {
      state.currentStep += 1;
    },
    prevStep: (state) => {
      state.currentStep = Math.max(0, state.currentStep - 1);
    },
    setProcessing: (state, action: PayloadAction<boolean>) => {
      state.isProcessing = action.payload;
    },
    setTransactionResult: (state, action: PayloadAction<PaymentResult | null>) => {
      state.lastTransactionResult = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    resetCheckout: (state) => {
      state.selectedProduct = null;
      state.quantity = 1;
      state.customerInfo = initialState.customerInfo;
      state.cardInfo = initialState.cardInfo;
      state.deliveryInfo = initialState.deliveryInfo;
      state.currentStep = 0;
      state.isProcessing = false;
      state.lastTransactionResult = null;
      state.error = null;
    },
    clearSensitiveData: (state) => {
      state.cardInfo = initialState.cardInfo;
    },
  },
});

export const {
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
} = checkoutSlice.actions;

export default checkoutSlice.reducer;
