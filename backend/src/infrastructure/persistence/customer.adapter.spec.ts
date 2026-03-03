import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CustomerAdapter } from './customer.adapter';
import { Customer } from '../../customers/entities/customer.entity';

describe('CustomerAdapter', () => {
  let adapter: CustomerAdapter;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomerAdapter,
        {
          provide: getRepositoryToken(Customer),
          useValue: mockRepository,
        },
      ],
    }).compile();

    adapter = module.get<CustomerAdapter>(CustomerAdapter);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a customer', async () => {
      const customerData = {
        name: 'John Doe',
        email: 'john@test.com',
        phone: '3001234567',
      };

      const createdCustomer = { id: 'cust-1', ...customerData };
      mockRepository.create.mockReturnValue(createdCustomer);
      mockRepository.save.mockResolvedValue(createdCustomer);

      const result = await adapter.create(customerData);

      expect(result).toEqual(createdCustomer);
      expect(mockRepository.create).toHaveBeenCalledWith(customerData);
      expect(mockRepository.save).toHaveBeenCalledWith(createdCustomer);
    });
  });

  describe('findById', () => {
    it('should find customer by id', async () => {
      const customer = { id: 'cust-1', name: 'John' };
      mockRepository.findOne.mockResolvedValue(customer);

      const result = await adapter.findById('cust-1');

      expect(result).toEqual(customer);
      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: 'cust-1' } });
    });

    it('should return null when not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      const result = await adapter.findById('non-existent');

      expect(result).toBeNull();
    });
  });

  describe('findByEmail', () => {
    it('should find customer by email', async () => {
      const customer = { id: 'cust-1', email: 'john@test.com' };
      mockRepository.findOne.mockResolvedValue(customer);

      const result = await adapter.findByEmail('john@test.com');

      expect(result).toEqual(customer);
      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { email: 'john@test.com' } });
    });
  });

  describe('update', () => {
    it('should update customer', async () => {
      const customer = { id: 'cust-1', name: 'John' };
      mockRepository.findOne.mockResolvedValue({ ...customer, name: 'Jane' });
      mockRepository.update.mockResolvedValue({ affected: 1 });

      const result = await adapter.update('cust-1', { name: 'Jane' });

      expect(mockRepository.update).toHaveBeenCalledWith('cust-1', { name: 'Jane' });
      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: 'cust-1' } });
    });
  });
});
