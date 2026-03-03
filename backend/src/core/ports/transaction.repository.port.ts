import { Transaction, TransactionStatus } from '../../transactions/entities/transaction.entity';

export interface TransactionRepository {
  create(transaction: Partial<Transaction>): Promise<Transaction>;
  findById(id: string): Promise<Transaction | null>;
  findByReference(reference: string): Promise<Transaction | null>;
  updateStatus(id: string, status: TransactionStatus, wompiTransactionId?: string, errorMessage?: string): Promise<Transaction>;
  findAll(): Promise<Transaction[]>;
}
