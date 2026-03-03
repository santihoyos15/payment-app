import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { ProductAdapter } from '../infrastructure/persistence/product.adapter';

describe('Product Entity', () => {
  describe('Product creation', () => {
    it('should have correct properties', () => {
      const product = new Product();
      product.id = 'test-id';
      product.name = 'Test Product';
      product.description = 'Test Description';
      product.price = 100000;
      product.stock = 10;
      product.imageUrl = 'http://test.com/image.jpg';
      product.deliveryFee = 10000;

      expect(product.id).toBe('test-id');
      expect(product.name).toBe('Test Product');
      expect(product.price).toBe(100000);
      expect(product.stock).toBe(10);
      expect(product.deliveryFee).toBe(10000);
    });
  });
});

describe('ProductAdapter Integration', () => {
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
    it('should return all products with correct data', async () => {
      const products = [
        { id: '1', name: 'Product 1', price: 100000, stock: 10 },
        { id: '2', name: 'Product 2', price: 200000, stock: 5 },
      ];
      mockRepository.find.mockResolvedValue(products);

      const result = await adapter.findAll();

      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Product 1');
      expect(result[1].price).toBe(200000);
    });
  });

  describe('updateStock', () => {
    it('should decrement stock correctly', async () => {
      const product = { id: '1', stock: 10 };
      mockRepository.increment.mockResolvedValue({});
      mockRepository.findOne.mockResolvedValue({ ...product, stock: 8 });

      const result = await adapter.updateStock('1', 2);

      expect(mockRepository.increment).toHaveBeenCalledWith(
        { id: '1' },
        'stock',
        -2
      );
    });
  });
});
