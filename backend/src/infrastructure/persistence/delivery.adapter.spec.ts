import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DeliveryAdapter } from './delivery.adapter';
import { Delivery } from '../../deliveries/entities/delivery.entity';

describe('DeliveryAdapter', () => {
  let adapter: DeliveryAdapter;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeliveryAdapter,
        {
          provide: getRepositoryToken(Delivery),
          useValue: mockRepository,
        },
      ],
    }).compile();

    adapter = module.get<DeliveryAdapter>(DeliveryAdapter);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a delivery', async () => {
      const deliveryData = {
        address: 'Test Address',
        city: 'Test City',
        department: 'Test Dept',
        status: 'pending',
        customerId: 'cust-1',
        transactionId: 'tx-1',
      };

      const createdDelivery = { id: 'del-1', ...deliveryData };
      mockRepository.create.mockReturnValue(createdDelivery);
      mockRepository.save.mockResolvedValue(createdDelivery);

      const result = await adapter.create(deliveryData);

      expect(result).toEqual(createdDelivery);
      expect(mockRepository.create).toHaveBeenCalledWith(deliveryData);
      expect(mockRepository.save).toHaveBeenCalledWith(createdDelivery);
    });
  });

  describe('findById', () => {
    it('should find delivery by id', async () => {
      const delivery = { id: 'del-1', address: 'Test' };
      mockRepository.findOne.mockResolvedValue(delivery);

      const result = await adapter.findById('del-1');

      expect(result).toEqual(delivery);
      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: 'del-1' } });
    });

    it('should return null when not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      const result = await adapter.findById('non-existent');

      expect(result).toBeNull();
    });
  });

  describe('findByTransactionId', () => {
    it('should find delivery by transaction id', async () => {
      const delivery = { id: 'del-1', transactionId: 'tx-1' };
      mockRepository.findOne.mockResolvedValue(delivery);

      const result = await adapter.findByTransactionId('tx-1');

      expect(result).toEqual(delivery);
      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { transactionId: 'tx-1' } });
    });
  });

  describe('update', () => {
    it('should update delivery', async () => {
      const delivery = { id: 'del-1', status: 'pending' };
      mockRepository.findOne.mockResolvedValue({ ...delivery, status: 'processing' });
      mockRepository.update.mockResolvedValue({ affected: 1 });

      const result = await adapter.update('del-1', { status: 'processing' });

      expect(mockRepository.update).toHaveBeenCalledWith('del-1', { status: 'processing' });
      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: 'del-1' } });
    });
  });
});
