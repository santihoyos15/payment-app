import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum TransactionStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  DECLINED = 'DECLINED',
  VOIDED = 'VOIDED',
}

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  reference: string;

  @Column('uuid')
  customerId: string;

  @Column('uuid')
  productId: string;

  @Column('int')
  quantity: number;

  @Column('decimal', { precision: 15, scale: 2 })
  amount: number;

  @Column('decimal', { precision: 15, scale: 2 })
  baseFee: number;

  @Column('decimal', { precision: 15, scale: 2 })
  deliveryFee: number;

  @Column('decimal', { precision: 15, scale: 2 })
  totalAmount: number;

  @Column({ default: 'PENDING' })
  status: string;

  @Column({ nullable: true })
  wompiTransactionId: string;

  @Column({ nullable: true })
  paymentMethodType: string;

  @Column({ nullable: true })
  cardLastFour: string;

  @Column({ nullable: true })
  cardBrand: string;

  @Column({ nullable: true })
  errorMessage: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
