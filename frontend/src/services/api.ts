import axios from 'axios';
import type { Product, CreateTransactionDto, PaymentResult } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const productService = {
  getAll: async (): Promise<Product[]> => {
    const response = await api.get('/products');
    return response.data;
  },
  getById: async (id: string): Promise<Product> => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },
};

export const transactionService = {
  create: async (data: CreateTransactionDto): Promise<PaymentResult> => {
    const response = await api.post('/transactions', data);
    return response.data;
  },
  getAll: async () => {
    const response = await api.get('/transactions');
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/transactions/${id}`);
    return response.data;
  },
  getByReference: async (reference: string) => {
    const response = await api.get(`/transactions/reference/${reference}`);
    return response.data;
  },
};

export default api;
