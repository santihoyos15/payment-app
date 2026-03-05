import { Injectable, NotFoundException } from '@nestjs/common';
import { TransactionAdapter } from '../infrastructure/persistence/transaction.adapter';
import { CreatePaymentUseCase, PaymentSuccess } from '../core/usecases/create-payment.usecase';
import { CreateTransactionDto } from './dto/transaction.dto';
import { WompiPaymentAdapter } from '../infrastructure/adapters/wompi-payment.adapter';
import { TransactionStatus } from './entities/transaction.entity';

@Injectable()
export class TransactionsService {
  constructor(
    private transactionAdapter: TransactionAdapter,
    private createPaymentUseCase: CreatePaymentUseCase,
    private wompiPaymentAdapter: WompiPaymentAdapter,
  ) {}

  async createPayment(dto: CreateTransactionDto): Promise<PaymentSuccess> {
    const result = await this.createPaymentUseCase.execute(dto);
    if (!result.success || !result.value) {
      throw new Error(result.error?.message || 'Unknown error');
    }
    return result.value;
  }

  async findAll() {
    return this.transactionAdapter.findAll();
  }

  async findById(id: string) {
    return this.transactionAdapter.findById(id);
  }

  async findByReference(reference: string) {
    return this.transactionAdapter.findByReference(reference);
  }

  async refreshStatus(id: string) {
    const transaction = await this.transactionAdapter.findById(id);
    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    // If no Wompi transaction ID, return current status
    if (!transaction.wompiTransactionId) {
      return { transaction, updated: false, message: 'No Wompi transaction associated' };
    }

    // If already in final state, don't refresh
    if (transaction.status === TransactionStatus.APPROVED || 
        transaction.status === TransactionStatus.DECLINED ||
        transaction.status === TransactionStatus.VOIDED) {
      return { transaction, updated: false, message: 'Transaction already in final state' };
    }

    // Query Wompi for current status
    const wompiResult = await this.wompiPaymentAdapter.getTransactionStatus(transaction.wompiTransactionId);
    
    // Map Wompi status to our status
    let newStatus: TransactionStatus | null = null;
    let errorMessage: string | undefined = transaction.errorMessage;
    
    if (wompiResult.status === 'APPROVED') {
      newStatus = TransactionStatus.APPROVED;
      errorMessage = undefined;
    } else if (wompiResult.status === 'DECLINED') {
      newStatus = TransactionStatus.DECLINED;
      errorMessage = wompiResult.statusMessage || 'Transaction declined';
    } else if (wompiResult.status === 'VOIDED') {
      newStatus = TransactionStatus.VOIDED;
      errorMessage = wompiResult.statusMessage || 'Transaction voided';
    }

    // Update if status changed
    if (newStatus && newStatus !== transaction.status) {
      const updatedTransaction = await this.transactionAdapter.updateStatus(
        id,
        newStatus,
        transaction.wompiTransactionId,
        errorMessage,
      );
      return { 
        transaction: updatedTransaction, 
        updated: true, 
        previousStatus: transaction.status,
        message: `Status updated from ${transaction.status} to ${newStatus}`
      };
    }

    return { transaction, updated: false, message: 'Status unchanged' };
  }
}
