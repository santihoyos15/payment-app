import { Injectable } from '@nestjs/common';
import { Transaction, TransactionStatus } from '../../transactions/entities/transaction.entity';
import { CreateTransactionDto } from '../../transactions/dto/transaction.dto';
import { ProductAdapter } from '../../infrastructure/persistence/product.adapter';
import { TransactionAdapter } from '../../infrastructure/persistence/transaction.adapter';
import { CustomerAdapter } from '../../infrastructure/persistence/customer.adapter';
import { DeliveryAdapter } from '../../infrastructure/persistence/delivery.adapter';
import { WompiPaymentAdapter } from '../../infrastructure/adapters/wompi-payment.adapter';
import { v4 as uuidv4 } from 'uuid';

export interface PaymentError {
  code: string;
  message: string;
}

export interface PaymentSuccess {
  transaction: Transaction;
  delivery: any;
}

const BASE_FEE = 2000;

@Injectable()
export class CreatePaymentUseCase {
  constructor(
    private productAdapter: ProductAdapter,
    private transactionAdapter: TransactionAdapter,
    private customerAdapter: CustomerAdapter,
    private deliveryAdapter: DeliveryAdapter,
    private wompiPayment: WompiPaymentAdapter,
  ) {}

  async execute(dto: CreateTransactionDto): Promise<{ success: boolean; value?: PaymentSuccess; error?: PaymentError }> {
    try {
      const product = await this.productAdapter.findById(dto.productId);
      if (!product) {
        return { success: false, error: { code: 'PRODUCT_NOT_FOUND', message: 'Product not found' } };
      }
      if (product.stock < dto.quantity) {
        return { success: false, error: { code: 'INSUFFICIENT_STOCK', message: 'Insufficient stock' } };
      }

      let customer = await this.customerAdapter.findByEmail(dto.customerEmail);
      if (!customer) {
        customer = await this.customerAdapter.create({
          name: dto.customerName,
          email: dto.customerEmail,
          phone: dto.customerPhone,
          documentNumber: dto.customerDocument,
        });
      }

      const reference = this.generateReference();
      const amount = product.price * dto.quantity;
      const deliveryFee = product.deliveryFee || 0;
      const totalAmount = amount + BASE_FEE + deliveryFee;

      const transaction = await this.transactionAdapter.create({
        reference,
        customerId: customer.id,
        productId: dto.productId,
        quantity: dto.quantity,
        amount,
        baseFee: BASE_FEE,
        deliveryFee,
        totalAmount,
        status: TransactionStatus.PENDING,
        paymentMethodType: 'CARD',
      });

      let finalStatus = TransactionStatus.PENDING;
      let wompiTransactionId: string | undefined;
      let errorMessage: string | undefined;

      try {
        const acceptanceToken = await this.wompiPayment.getAcceptanceToken();
        console.log('Acceptance token obtained');
        
        const tokenResult = await this.wompiPayment.tokenizeCard(
          dto.cardNumber,
          dto.cardExpMonth,
          dto.cardExpYear,
          dto.cardCvv,
          dto.cardHolder,
        );
        console.log('Tokenization result:', JSON.stringify(tokenResult));

        if (tokenResult.status !== 'CREATED') {
          console.error('Tokenization failed with status:', tokenResult.status);
          finalStatus = TransactionStatus.DECLINED;
          errorMessage = 'Failed to tokenize card';
        } else {
          console.log('Tokenization successful, token ID:', tokenResult.id);
          if (!tokenResult.id) {
            finalStatus = TransactionStatus.DECLINED;
            errorMessage = 'Failed to get card token';
          } else {
            const paymentResult = await this.wompiPayment.createTransaction(
              acceptanceToken,
              Math.round(totalAmount * 100),
              reference,
              dto.customerEmail,
              tokenResult.id,
              dto.installments || 1,
            );

            // Wompi returns PENDING initially, we need to check status after a delay
            if (paymentResult.status === 'APPROVED') {
              finalStatus = TransactionStatus.APPROVED;
              wompiTransactionId = paymentResult.id;
              await this.productAdapter.updateStock(dto.productId, dto.quantity);
            } else if (paymentResult.status === 'PENDING') {
              // Wait 3 seconds and check final status
              await new Promise(resolve => setTimeout(resolve, 3000));
              const finalResult = await this.wompiPayment.getTransactionStatus(paymentResult.id);
              
              if (finalResult.status === 'APPROVED') {
                finalStatus = TransactionStatus.APPROVED;
                wompiTransactionId = finalResult.id;
                await this.productAdapter.updateStock(dto.productId, dto.quantity);
              } else if (finalResult.status === 'PENDING') {
                // Still pending after check, don't show as error
                finalStatus = TransactionStatus.PENDING;
                wompiTransactionId = finalResult.id;
              } else {
                finalStatus = TransactionStatus.DECLINED;
                errorMessage = finalResult.statusMessage || `Transaction ${finalResult.status}`;
              }
            } else {
              finalStatus = TransactionStatus.DECLINED;
              errorMessage = paymentResult.statusMessage || `Transaction ${paymentResult.status}`;
            }
          }
        }
      } catch (paymentError: any) {
        console.error('Payment processing error:', paymentError.message);
        errorMessage = paymentError.message;
        finalStatus = TransactionStatus.DECLINED;
      }

      const updatedTransaction = await this.transactionAdapter.updateStatus(
        transaction.id,
        finalStatus,
        wompiTransactionId,
        errorMessage,
      );

      const delivery = await this.deliveryAdapter.create({
        address: dto.deliveryAddress,
        city: dto.deliveryCity,
        department: dto.deliveryDepartment,
        notes: dto.deliveryNotes,
        status: finalStatus === TransactionStatus.APPROVED ? 'processing' : 'pending',
        customerId: customer.id,
        transactionId: transaction.id,
      });

      return {
        success: true,
        value: {
          transaction: updatedTransaction,
          delivery,
        },
      };
    } catch (error: any) {
      return { success: false, error: { code: 'UNKNOWN_ERROR', message: error.message } };
    }
  }

  private generateReference(): string {
    return `PAY-${uuidv4().substring(0, 8).toUpperCase()}-${Date.now()}`;
  }
}
