import { Test, TestingModule } from '@nestjs/testing';
import { CreatePaymentUseCase } from './create-payment.usecase';
import { ProductAdapter } from '../../infrastructure/persistence/product.adapter';
import { TransactionAdapter } from '../../infrastructure/persistence/transaction.adapter';
import { CustomerAdapter } from '../../infrastructure/persistence/customer.adapter';
import { DeliveryAdapter } from '../../infrastructure/persistence/delivery.adapter';
import { WompiPaymentAdapter } from '../../infrastructure/adapters/wompi-payment.adapter';

describe('CreatePaymentUseCase', () => {
  let useCase: CreatePaymentUseCase;

  const mockProductAdapter = {
    findById: jest.fn(),
    updateStock: jest.fn(),
  };

  const mockTransactionAdapter = {
    create: jest.fn(),
    updateStatus: jest.fn(),
    findById: jest.fn(),
  };

  const mockCustomerAdapter = {
    findByEmail: jest.fn(),
    create: jest.fn(),
  };

  const mockDeliveryAdapter = {
    create: jest.fn(),
  };

  const mockWompiPayment = {
    getAcceptanceToken: jest.fn(),
    tokenizeCard: jest.fn(),
    createTransaction: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreatePaymentUseCase,
        { provide: ProductAdapter, useValue: mockProductAdapter },
        { provide: TransactionAdapter, useValue: mockTransactionAdapter },
        { provide: CustomerAdapter, useValue: mockCustomerAdapter },
        { provide: DeliveryAdapter, useValue: mockDeliveryAdapter },
        { provide: WompiPaymentAdapter, useValue: mockWompiPayment },
      ],
    }).compile();

    useCase = module.get<CreatePaymentUseCase>(CreatePaymentUseCase);
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });;

  afterEach(() => {
    jest.clearAllMocks();
  });

  const mockDto = {
    productId: 'prod-1',
    quantity: 2,
    customerName: 'John Doe',
    customerEmail: 'john@test.com',
    customerPhone: '3001234567',
    cardNumber: '4242424242424242',
    cardExpMonth: '12',
    cardExpYear: '25',
    cardCvv: '123',
    cardHolder: 'John Doe',
    deliveryAddress: 'Test Address',
    deliveryCity: 'Test City',
    deliveryDepartment: 'Test Dept',
  };

  describe('execute', () => {
    it('should return error when product not found', async () => {
      mockProductAdapter.findById.mockResolvedValue(null);

      const result = await useCase.execute(mockDto as any);

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('PRODUCT_NOT_FOUND');
    });

    it('should return error when insufficient stock', async () => {
      mockProductAdapter.findById.mockResolvedValue({ id: 'prod-1', stock: 1, price: 100000, deliveryFee: 10000 });

      const result = await useCase.execute(mockDto as any);

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('INSUFFICIENT_STOCK');
    });

    it('should create customer if not exists', async () => {
      const product = { id: 'prod-1', stock: 10, price: 100000, deliveryFee: 10000 };
      const customer = { id: 'cust-1', name: 'John Doe', email: 'john@test.com' };
      const transaction = { id: 'tx-1', reference: 'PAY-123' };
      const delivery = { id: 'del-1' };

      mockProductAdapter.findById.mockResolvedValue(product);
      mockCustomerAdapter.findByEmail.mockResolvedValue(null);
      mockCustomerAdapter.create.mockResolvedValue(customer);
      mockTransactionAdapter.create.mockResolvedValue(transaction);
      mockTransactionAdapter.updateStatus.mockResolvedValue(transaction);
      mockDeliveryAdapter.create.mockResolvedValue(delivery);

      const result = await useCase.execute(mockDto as any);

      expect(mockCustomerAdapter.create).toHaveBeenCalled();
      expect(result.success).toBe(true);
    });

    it('should update stock on successful payment', async () => {
      const product = { id: 'prod-1', stock: 10, price: 100000, deliveryFee: 10000 };
      const customer = { id: 'cust-1' };
      const transaction = { id: 'tx-1', reference: 'PAY-123', status: 'APPROVED' };
      const delivery = { id: 'del-1' };

      mockProductAdapter.findById.mockResolvedValue(product);
      mockCustomerAdapter.findByEmail.mockResolvedValue(customer);
      mockTransactionAdapter.create.mockResolvedValue(transaction);
      mockTransactionAdapter.updateStatus.mockResolvedValue({ ...transaction, status: 'APPROVED' });
      mockDeliveryAdapter.create.mockResolvedValue(delivery);
      mockWompiPayment.getAcceptanceToken.mockResolvedValue('acceptance_token');
      mockWompiPayment.tokenizeCard.mockResolvedValue({ id: 'tok_123', status: 'APPROVED' });
      mockWompiPayment.createTransaction.mockResolvedValue({
        id: 'wompi_tx_1',
        status: 'APPROVED',
      });

      const result = await useCase.execute(mockDto as any);

      expect(mockProductAdapter.updateStock).toHaveBeenCalledWith('prod-1', 2);
    });

    it('should handle payment failure', async () => {
      const product = { id: 'prod-1', stock: 10, price: 100000, deliveryFee: 10000 };
      const customer = { id: 'cust-1' };
      const transaction = { id: 'tx-1', reference: 'PAY-123' };
      const delivery = { id: 'del-1' };

      mockProductAdapter.findById.mockResolvedValue(product);
      mockCustomerAdapter.findByEmail.mockResolvedValue(customer);
      mockTransactionAdapter.create.mockResolvedValue(transaction);
      mockTransactionAdapter.updateStatus.mockResolvedValue({ ...transaction, status: 'DECLINED' });
      mockDeliveryAdapter.create.mockResolvedValue(delivery);
      mockWompiPayment.getAcceptanceToken.mockResolvedValue('acceptance_token');
      mockWompiPayment.tokenizeCard.mockResolvedValue({ id: 'tok_123', status: 'APPROVED' });
      mockWompiPayment.createTransaction.mockResolvedValue({
        status: 'DECLINED',
        statusMessage: 'Card declined',
      });

      const result = await useCase.execute(mockDto as any);

      expect(result.success).toBe(true);
      expect(result.value?.transaction.status).toBe('DECLINED');
    });

    it('should handle tokenization failure', async () => {
      const product = { id: 'prod-1', stock: 10, price: 100000, deliveryFee: 10000 };
      const customer = { id: 'cust-1' };
      const transaction = { id: 'tx-1', reference: 'PAY-123' };

      mockProductAdapter.findById.mockResolvedValue(product);
      mockCustomerAdapter.findByEmail.mockResolvedValue(customer);
      mockTransactionAdapter.create.mockResolvedValue(transaction);
      mockTransactionAdapter.updateStatus.mockResolvedValue({ ...transaction, status: 'DECLINED' });
      mockWompiPayment.getAcceptanceToken.mockResolvedValue('acceptance_token');
      mockWompiPayment.tokenizeCard.mockResolvedValue({ status: 'DECLINED' });

      const result = await useCase.execute(mockDto as any);

      expect(result.success).toBe(true);
      expect(result.value?.transaction.status).toBe('DECLINED');
    });

    it('should handle unknown error', async () => {
      mockProductAdapter.findById.mockRejectedValue(new Error('Database error'));

      const result = await useCase.execute(mockDto as any);

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('UNKNOWN_ERROR');
    });

    it('should handle product without delivery fee', async () => {
      const product = { id: 'prod-1', stock: 10, price: 100000 }; // no deliveryFee
      const customer = { id: 'cust-1' };
      const transaction = { id: 'tx-1', reference: 'PAY-123', status: 'APPROVED' };
      const delivery = { id: 'del-1' };

      mockProductAdapter.findById.mockResolvedValue(product);
      mockCustomerAdapter.findByEmail.mockResolvedValue(customer);
      mockTransactionAdapter.create.mockResolvedValue(transaction);
      mockTransactionAdapter.updateStatus.mockResolvedValue({ ...transaction, status: 'APPROVED' });
      mockDeliveryAdapter.create.mockResolvedValue(delivery);
      mockWompiPayment.getAcceptanceToken.mockResolvedValue('acceptance_token');
      mockWompiPayment.tokenizeCard.mockResolvedValue({ id: 'tok_123', status: 'APPROVED' });
      mockWompiPayment.createTransaction.mockResolvedValue({
        id: 'wompi_tx_1',
        status: 'APPROVED',
      });

      const result = await useCase.execute(mockDto as any);

      expect(result.success).toBe(true);
      // Verify transaction was created with delivery fee as 0
      const callArgs = mockTransactionAdapter.create.mock.calls[0][0];
      expect(callArgs.deliveryFee).toBe(0);
    });
  });
});
