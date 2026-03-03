import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { ProductAdapter } from '../infrastructure/persistence/product.adapter';

@Injectable()
export class ProductsService implements OnModuleInit {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    private productAdapter: ProductAdapter,
  ) {}

  async onModuleInit() {
    await this.seedProducts();
  }

  async findAll(): Promise<Product[]> {
    return this.productAdapter.findAll();
  }

  async findOne(id: string): Promise<Product | null> {
    return this.productAdapter.findById(id);
  }

  async updateStock(id: string, quantity: number): Promise<Product> {
    return this.productAdapter.updateStock(id, quantity);
  }

  private async seedProducts() {
    const count = await this.productRepository.count();
    if (count === 0) {
      const products = [
        {
          name: 'Premium Wireless Headphones',
          description: 'High-quality wireless headphones with noise cancellation, 30-hour battery life, and premium sound quality.',
          price: 299900,
          stock: 50,
          imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
          deliveryFee: 15000,
        },
        {
          name: 'Smart Watch Pro',
          description: 'Advanced smartwatch with health monitoring, GPS, and water resistance. Compatible with iOS and Android.',
          price: 459900,
          stock: 30,
          imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
          deliveryFee: 12000,
        },
        {
          name: 'Portable Bluetooth Speaker',
          description: 'Powerful portable speaker with 360-degree sound, 20-hour battery, and IPX7 waterproof rating.',
          price: 189900,
          stock: 75,
          imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400',
          deliveryFee: 10000,
        },
        {
          name: 'Mechanical Gaming Keyboard',
          description: 'RGB mechanical keyboard with customizable switches, programmable macros, and aircraft-grade aluminum frame.',
          price: 349900,
          stock: 25,
          imageUrl: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=400',
          deliveryFee: 11000,
        },
        {
          name: 'Ultra HD Webcam',
          description: '4K webcam with autofocus, built-in microphone, and privacy shutter. Perfect for video calls and streaming.',
          price: 229900,
          stock: 40,
          imageUrl: 'https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=400',
          deliveryFee: 9000,
        },
      ];

      for (const product of products) {
        await this.productRepository.save(this.productRepository.create(product));
      }
      console.log('Products seeded successfully');
    }
  }
}
