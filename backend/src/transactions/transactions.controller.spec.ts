import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';
import { Transaction, TransactionStatus } from './entities/transaction.entity';
import { Delivery } from '../deliveries/entities/delivery.entity';

describe('TransactionsController', () => {
  let controller: TransactionsController;
  let service: TransactionsService;

  const mockTransaction: Transaction = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    reference: 'PAY-TEST123-123456',
    customerId: 'customer-id-1',
    productId: 'product-id-1',
    quantity: 2,
    amount: 200000,
    baseFee: 2000,
    deliveryFee: 10000,
    totalAmount: 212000,
    status: TransactionStatus.PENDING,
    wompiTransactionId: '',
    paymentMethodType: 'CARD',
    cardLastFour: '',
    cardBrand: '',
    errorMessage: '',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockDelivery: Delivery = {
    id: 'delivery-id-1',
    address: 'Test Address',
    city: 'Test City',
    department: 'Test Department',
    notes: '',
    status: 'pending',
    customerId: 'customer-id-1',
    transactionId: 'transaction-id-1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockTransactionsService = {
    createPayment: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    findByReference: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionsController],
      providers: [
        {
          provide: TransactionsService,
          useValue: mockTransactionsService,
        },
      ],
    }).compile();

    controller = module.get<TransactionsController>(TransactionsController);
    service = module.get<TransactionsService>(TransactionsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createPayment', () => {
    it('should create a payment and return result', async () => {
      const createPaymentDto = {
        productId: 'product-id-1',
        quantity: 2,
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        customerPhone: '3001234567',
        cardNumber: '4242424242424242',
        cardExpMonth: '12',
        cardExpYear: '25',
        cardCvv: '123',
        cardHolder: 'John Doe',
        deliveryAddress: 'Test Address',
        deliveryCity: 'Test City',
        deliveryDepartment: 'Test Department',
      };

      const mockResult = {
        transaction: mockTransaction,
        delivery: mockDelivery,
      };

      mockTransactionsService.createPayment.mockResolvedValue(mockResult);

      const result = await controller.createPayment(createPaymentDto);

      expect(result).toEqual(mockResult);
      expect(mockTransactionsService.createPayment).toHaveBeenCalledWith(createPaymentDto);
    });

    it('should throw error when payment fails', async () => {
      const createPaymentDto = {
        productId: 'product-id-1',
        quantity: 2,
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        customerPhone: '3001234567',
        cardNumber: '4242424242424242',
        cardExpMonth: '12',
        cardExpYear: '25',
        cardCvv: '123',
        cardHolder: 'John Doe',
        deliveryAddress: 'Test Address',
        deliveryCity: 'Test City',
        deliveryDepartment: 'Test Department',
      };

      mockTransactionsService.createPayment.mockRejectedValue(new Error('Payment failed'));

      await expect(controller.createPayment(createPaymentDto)).rejects.toThrow('Payment failed');
    });
  });

  describe('findAll', () => {
    it('should return all transactions', async () => {
      const transactions = [mockTransaction];
      mockTransactionsService.findAll.mockResolvedValue(transactions);

      const result = await controller.findAll();

      expect(result).toEqual(transactions);
      expect(mockTransactionsService.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('findOne', () => {
    it('should return a transaction by id', async () => {
      mockTransactionsService.findById.mockResolvedValue(mockTransaction);

      const result = await controller.findOne(mockTransaction.id);

      expect(result).toEqual(mockTransaction);
      expect(mockTransactionsService.findById).toHaveBeenCalledWith(mockTransaction.id);
    });
  });

  describe('findByReference', () => {
    it('should return a transaction by reference', async () => {
      mockTransactionsService.findByReference.mockResolvedValue(mockTransaction);

      const result = await controller.findByReference(mockTransaction.reference);

      expect(result).toEqual(mockTransaction);
      expect(mockTransactionsService.findByReference).toHaveBeenCalledWith(mockTransaction.reference);
    });
  });
});
