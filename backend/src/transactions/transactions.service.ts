import { Injectable } from '@nestjs/common';
import { TransactionAdapter } from '../infrastructure/persistence/transaction.adapter';
import { CreatePaymentUseCase, PaymentSuccess } from '../core/usecases/create-payment.usecase';
import { CreateTransactionDto } from './dto/transaction.dto';

@Injectable()
export class TransactionsService {
  constructor(
    private transactionAdapter: TransactionAdapter,
    private createPaymentUseCase: CreatePaymentUseCase,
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
}
