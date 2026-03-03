import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TransactionAdapter } from './transaction.adapter';
import { Transaction, TransactionStatus } from '../../transactions/entities/transaction.entity';

describe('TransactionAdapter', () => {
  let adapter: TransactionAdapter;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionAdapter,
        {
          provide: getRepositoryToken(Transaction),
          useValue: mockRepository,
        },
      ],
    }).compile();

    adapter = module.get<TransactionAdapter>(TransactionAdapter);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a transaction', async () => {
      const transactionData = {
        reference: 'PAY-123',
        customerId: 'cust-1',
        productId: 'prod-1',
        quantity: 2,
        amount: 200000,
        baseFee: 2000,
        deliveryFee: 10000,
        totalAmount: 212000,
        status: TransactionStatus.PENDING,
        paymentMethodType: 'CARD',
      };

      const createdTransaction = { id: 'tx-1', ...transactionData };
      mockRepository.create.mockReturnValue(createdTransaction);
      mockRepository.save.mockResolvedValue(createdTransaction);

      const result = await adapter.create(transactionData);

      expect(result).toEqual(createdTransaction);
      expect(mockRepository.create).toHaveBeenCalledWith(transactionData);
      expect(mockRepository.save).toHaveBeenCalledWith(createdTransaction);
    });
  });

  describe('findById', () => {
    it('should find transaction by id', async () => {
      const transaction = { id: 'tx-1', reference: 'PAY-123' };
      mockRepository.findOne.mockResolvedValue(transaction);

      const result = await adapter.findById('tx-1');

      expect(result).toEqual(transaction);
      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: 'tx-1' } });
    });

    it('should return null when not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      const result = await adapter.findById('non-existent');

      expect(result).toBeNull();
    });
  });

  describe('findByReference', () => {
    it('should find transaction by reference', async () => {
      const transaction = { id: 'tx-1', reference: 'PAY-123' };
      mockRepository.findOne.mockResolvedValue(transaction);

      const result = await adapter.findByReference('PAY-123');

      expect(result).toEqual(transaction);
      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { reference: 'PAY-123' } });
    });
  });

  describe('updateStatus', () => {
    it('should update transaction status', async () => {
      const transaction = { id: 'tx-1', status: TransactionStatus.PENDING };
      mockRepository.findOne.mockResolvedValue({ ...transaction, status: TransactionStatus.APPROVED });
      mockRepository.update.mockResolvedValue({ affected: 1 });

      const result = await adapter.updateStatus('tx-1', TransactionStatus.APPROVED, 'wompi-123');

      expect(mockRepository.update).toHaveBeenCalledWith('tx-1', {
        status: TransactionStatus.APPROVED,
        wompiTransactionId: 'wompi-123',
        errorMessage: undefined,
      });
    });

    it('should update with error message', async () => {
      const transaction = { id: 'tx-1', status: TransactionStatus.PENDING };
      mockRepository.findOne.mockResolvedValue(transaction);
      mockRepository.update.mockResolvedValue({ affected: 1 });

      await adapter.updateStatus('tx-1', TransactionStatus.DECLINED, undefined, 'Card declined');

      expect(mockRepository.update).toHaveBeenCalledWith('tx-1', {
        status: TransactionStatus.DECLINED,
        wompiTransactionId: undefined,
        errorMessage: 'Card declined',
      });
    });
  });

  describe('findAll', () => {
    it('should return all transactions', async () => {
      const transactions = [{ id: 'tx-1' }, { id: 'tx-2' }];
      mockRepository.find.mockResolvedValue(transactions);

      const result = await adapter.findAll();

      expect(result).toEqual(transactions);
      expect(mockRepository.find).toHaveBeenCalledWith({ order: { createdAt: 'DESC' } });
    });
  });
});
