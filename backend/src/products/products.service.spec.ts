import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ProductsService } from './products.service';
import { Product } from './entities/product.entity';
import { ProductAdapter } from '../infrastructure/persistence/product.adapter';

describe('ProductsService', () => {
  let service: ProductsService;

  const mockRepository = {
    count: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
  };

  const mockProductAdapter = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
    updateStock: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: getRepositoryToken(Product),
          useValue: mockRepository,
        },
        {
          provide: ProductAdapter,
          useValue: mockProductAdapter,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return array of products', async () => {
      const products = [
        { id: '1', name: 'Product 1', price: 100000, stock: 10 },
        { id: '2', name: 'Product 2', price: 200000, stock: 5 },
      ];
      mockProductAdapter.findAll.mockResolvedValue(products);

      const result = await service.findAll();

      expect(result).toEqual(products);
      expect(mockProductAdapter.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return empty array when no products', async () => {
      mockProductAdapter.findAll.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
      expect(mockProductAdapter.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('findOne', () => {
    it('should return a product by id', async () => {
      const product = { id: '1', name: 'Product 1', price: 100000, stock: 10 };
      mockProductAdapter.findById.mockResolvedValue(product);

      const result = await service.findOne('1');

      expect(result).toEqual(product);
      expect(mockProductAdapter.findById).toHaveBeenCalledWith('1');
    });

    it('should return null when product not found', async () => {
      mockProductAdapter.findById.mockResolvedValue(null);

      const result = await service.findOne('non-existent');

      expect(result).toBeNull();
    });
  });

  describe('updateStock', () => {
    it('should update product stock', async () => {
      const product = { id: '1', name: 'Product 1', price: 100000, stock: 10 };
      mockProductAdapter.updateStock.mockResolvedValue(product);

      const result = await service.updateStock('1', 5);

      expect(mockProductAdapter.updateStock).toHaveBeenCalledWith('1', 5);
    });
  });

  describe('onModuleInit', () => {
    it('should seed products when database is empty', async () => {
      mockRepository.count.mockResolvedValue(0);
      mockRepository.create.mockImplementation((data) => data);
      mockRepository.save.mockImplementation((data) => ({ id: '1', ...data }));

      await service.onModuleInit();

      expect(mockRepository.count).toHaveBeenCalledTimes(1);
      expect(mockRepository.save).toHaveBeenCalledTimes(5);
    });

    it('should not seed products when database has data', async () => {
      mockRepository.count.mockResolvedValue(5);

      await service.onModuleInit();

      expect(mockRepository.count).toHaveBeenCalledTimes(1);
      expect(mockRepository.save).not.toHaveBeenCalled();
    });
  });
});
