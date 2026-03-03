import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column('text')
  description: string;

  @Column('decimal', { precision: 15, scale: 2 })
  price: number;

  @Column('int')
  stock: number;

  @Column('text', { nullable: true })
  imageUrl: string;

  @Column('decimal', { precision: 15, scale: 2, default: 0 })
  deliveryFee: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
