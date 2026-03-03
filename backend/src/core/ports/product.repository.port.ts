import { Product } from '../../products/entities/product.entity';

export interface ProductRepository {
  findAll(): Promise<Product[]>;
  findOne(id: string): Promise<Product | null>;
  findById(id: string): Promise<Product | null>;
  updateStock(id: string, quantity: number): Promise<Product>;
}
