import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction, TransactionStatus } from '../../transactions/entities/transaction.entity';
import { TransactionRepository } from '../../core/ports/transaction.repository.port';

@Injectable()
export class TransactionAdapter implements TransactionRepository {
  constructor(
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
  ) {}

  async create(transaction: Partial<Transaction>): Promise<Transaction> {
    const newTransaction = this.transactionRepository.create(transaction);
    return this.transactionRepository.save(newTransaction);
  }

  async findById(id: string): Promise<Transaction | null> {
    return this.transactionRepository.findOne({ where: { id } });
  }

  async findByReference(reference: string): Promise<Transaction | null> {
    return this.transactionRepository.findOne({ where: { reference } });
  }

  async updateStatus(
    id: string,
    status: TransactionStatus,
    wompiTransactionId?: string,
    errorMessage?: string,
  ): Promise<Transaction> {
    await this.transactionRepository.update(id, {
      status,
      wompiTransactionId,
      errorMessage,
    });
    return this.findById(id) as Promise<Transaction>;
  }

  async findAll(): Promise<Transaction[]> {
    return this.transactionRepository.find({ order: { createdAt: 'DESC' } });
  }
}
