import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ProductAdapter } from './product.adapter';
import { Product } from '../../products/entities/product.entity';

describe('ProductAdapter', () => {
  let adapter: ProductAdapter;

  const mockRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    increment: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductAdapter,
        {
          provide: getRepositoryToken(Product),
          useValue: mockRepository,
        },
      ],
    }).compile();

    adapter = module.get<ProductAdapter>(ProductAdapter);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return all products', async () => {
      const products = [{ id: '1', name: 'Product 1' }];
      mockRepository.find.mockResolvedValue(products);

      const result = await adapter.findAll();

      expect(result).toEqual(products);
    });
  });

  describe('findOne', () => {
    it('should return product by id', async () => {
      const product = { id: '1', name: 'Product 1' };
      mockRepository.findOne.mockResolvedValue(product);

      const result = await adapter.findOne('1');

      expect(result).toEqual(product);
    });
  });

  describe('findById', () => {
    it('should return product by id', async () => {
      const product = { id: '1', name: 'Product 1' };
      mockRepository.findOne.mockResolvedValue(product);

      const result = await adapter.findById('1');

      expect(result).toEqual(product);
    });
  });

  describe('updateStock', () => {
    it('should update product stock', async () => {
      const product = { id: '1', name: 'Product 1', stock: 10 };
      mockRepository.increment.mockResolvedValue({});
      mockRepository.findOne.mockResolvedValue(product);

      const result = await adapter.updateStock('1', 5);

      expect(mockRepository.increment).toHaveBeenCalledWith(
        { id: '1' },
        'stock',
        -5,
      );
    });
  });
});
