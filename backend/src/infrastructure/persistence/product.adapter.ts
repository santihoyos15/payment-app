import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../../products/entities/product.entity';
import { ProductRepository } from '../../core/ports/product.repository.port';

@Injectable()
export class ProductAdapter implements ProductRepository {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async findAll(): Promise<Product[]> {
    return this.productRepository.find();
  }

  async findOne(id: string): Promise<Product | null> {
    return this.productRepository.findOne({ where: { id } });
  }

  async findById(id: string): Promise<Product | null> {
    return this.productRepository.findOne({ where: { id } });
  }

  async updateStock(id: string, quantity: number): Promise<Product> {
    await this.productRepository.increment({ id }, 'stock', -quantity);
    return this.findById(id) as Promise<Product>;
  }
}
