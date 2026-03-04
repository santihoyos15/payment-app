import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { WompiPaymentAdapter } from './wompi-payment.adapter';
import axios from 'axios';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('WompiPaymentAdapter', () => {
  let adapter: WompiPaymentAdapter;
  let mockAxiosInstance: any;

  beforeEach(async () => {
    mockAxiosInstance = {
      get: jest.fn(),
      post: jest.fn(),
    };
    
    mockedAxios.create.mockReturnValue(mockAxiosInstance as any);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WompiPaymentAdapter,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultValue?: string) => {
              const config: Record<string, string> = {
                'WOMPI_SANDBOX_URL': 'https://api-sandbox.co.uat.wompi.dev/v1',
                'WOMPI_PUBLIC_KEY': 'pub_test_key',
                'WOMPI_PRIVATE_KEY': 'prv_test_key',
                'WOMPI_INTEGRITY_KEY': 'integ_test_key',
              };
              return config[key] || defaultValue;
            }),
          },
        },
      ],
    }).compile();

    adapter = module.get<WompiPaymentAdapter>(WompiPaymentAdapter);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAcceptanceToken', () => {
    it('should return acceptance token on success', async () => {
      mockAxiosInstance.get.mockResolvedValue({
        data: { data: { presigned_acceptance: { acceptance_token: 'token_123' } } },
      });

      const result = await adapter.getAcceptanceToken();

      expect(result).toBe('token_123');
      expect(mockAxiosInstance.get).toHaveBeenCalled();
    });

    it('should return placeholder on error', async () => {
      mockAxiosInstance.get.mockRejectedValue(new Error('Network error'));

      const result = await adapter.getAcceptanceToken();

      expect(result).toBe('acceptance_token_placeholder');
    });
  });

  describe('tokenizeCard', () => {
    it('should tokenize card successfully', async () => {
      mockAxiosInstance.post.mockResolvedValue({
        data: { data: { id: 'tok_123', status: 'APPROVED' } },
      });

      const result = await adapter.tokenizeCard(
        '4242424242424242',
        '12',
        '25',
        '123',
        'John Doe'
      );

      expect(result).toEqual({ id: 'tok_123', status: 'APPROVED' });
      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        '/tokens/cards',
        expect.objectContaining({
          number: '4242424242424242',
          exp_month: '12',
          exp_year: '25',
          cvc: '123',
          card_holder: 'John Doe',
        }),
        expect.any(Object)
      );
    });
  });

  describe('createTransaction', () => {
    it('should create transaction successfully', async () => {
      mockAxiosInstance.post.mockResolvedValue({
        data: {
          data: {
            id: 'wompi_tx_123',
            status: 'APPROVED',
            status_message: 'Approved',
            payment_method: {
              extra: {
                last_four: '4242',
                brand: 'VISA',
              },
            },
          },
        },
      });

      const result = await adapter.createTransaction(
        'acceptance_token',
        100000,
        'PAY-123',
        'test@test.com',
        'tok_123',
        1
      );

      expect(result).toEqual({
        id: 'wompi_tx_123',
        status: 'APPROVED',
        statusMessage: 'Approved',
        cardLastFour: '4242',
        cardBrand: 'VISA',
      });
    });

    it('should handle declined transaction', async () => {
      mockAxiosInstance.post.mockResolvedValue({
        data: {
          data: {
            id: 'wompi_tx_456',
            status: 'DECLINED',
            status_message: 'Card declined',
          },
        },
      });

      const result = await adapter.createTransaction(
        'acceptance_token',
        100000,
        'PAY-456',
        'test@test.com',
        'tok_123',
        1
      );

      expect(result.status).toBe('DECLINED');
    });
  });

  describe('getTransactionStatus', () => {
    it('should get transaction status', async () => {
      mockAxiosInstance.get.mockResolvedValue({
        data: {
          data: {
            id: 'wompi_tx_123',
            status: 'APPROVED',
            status_message: 'Approved',
            payment_method: {
              extra: {
                last_four: '4242',
                brand: 'VISA',
              },
            },
          },
        },
      });

      const result = await adapter.getTransactionStatus('wompi_tx_123');

      expect(result.status).toBe('APPROVED');
      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/transactions/wompi_tx_123');
    });

    it('should handle transaction with missing payment method', async () => {
      mockAxiosInstance.get.mockResolvedValue({
        data: {
          data: {
            id: 'wompi_tx_456',
            status: 'DECLINED',
            status_message: 'Card declined',
          },
        },
      });

      const result = await adapter.getTransactionStatus('wompi_tx_456');

      expect(result.status).toBe('DECLINED');
      expect(result.cardLastFour).toBeUndefined();
      expect(result.cardBrand).toBeUndefined();
    });
  });
});
