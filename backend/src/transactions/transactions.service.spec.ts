import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TransactionsService } from './transactions.service';
import { Transaction } from './entities/transaction.entity';
import { TransactionAdapter } from '../infrastructure/persistence/transaction.adapter';
import { CreatePaymentUseCase } from '../core/usecases/create-payment.usecase';

describe('TransactionsService', () => {
  let service: TransactionsService;

  const mockTransactionAdapter = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    findByReference: jest.fn(),
  };

  const mockCreatePaymentUseCase = {
    execute: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        {
          provide: TransactionAdapter,
          useValue: mockTransactionAdapter,
        },
        {
          provide: CreatePaymentUseCase,
          useValue: mockCreatePaymentUseCase,
        },
      ],
    }).compile();

    service = module.get<TransactionsService>(TransactionsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createPayment', () => {
    it('should create a payment successfully', async () => {
      const dto = {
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

      const mockResult = {
        transaction: { id: 'tx-1', reference: 'PAY-123' },
        delivery: { id: 'del-1' },
      };

      mockCreatePaymentUseCase.execute.mockResolvedValue({
        success: true,
        value: mockResult,
      });

      const result = await service.createPayment(dto);

      expect(result).toEqual(mockResult);
      expect(mockCreatePaymentUseCase.execute).toHaveBeenCalledWith(dto);
    });

    it('should throw error when payment fails', async () => {
      const dto = {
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

      mockCreatePaymentUseCase.execute.mockResolvedValue({
        success: false,
        error: { code: 'TEST_ERROR', message: 'Test error' },
      });

      await expect(service.createPayment(dto)).rejects.toThrow('Test error');
    });

    it('should throw unknown error when no message provided', async () => {
      const dto = {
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

      mockCreatePaymentUseCase.execute.mockResolvedValue({
        success: false,
        error: { code: 'TEST_ERROR' },
      });

      await expect(service.createPayment(dto)).rejects.toThrow('Unknown error');
    });
  });

  describe('findAll', () => {
    it('should return all transactions', async () => {
      const transactions = [{ id: 'tx-1' }, { id: 'tx-2' }];
      mockTransactionAdapter.findAll.mockResolvedValue(transactions);

      const result = await service.findAll();

      expect(result).toEqual(transactions);
    });
  });

  describe('findById', () => {
    it('should return transaction by id', async () => {
      const transaction = { id: 'tx-1' };
      mockTransactionAdapter.findById.mockResolvedValue(transaction);

      const result = await service.findById('tx-1');

      expect(result).toEqual(transaction);
    });
  });

  describe('findByReference', () => {
    it('should return transaction by reference', async () => {
      const transaction = { id: 'tx-1', reference: 'PAY-123' };
      mockTransactionAdapter.findByReference.mockResolvedValue(transaction);

      const result = await service.findByReference('PAY-123');

      expect(result).toEqual(transaction);
    });
  });
});
