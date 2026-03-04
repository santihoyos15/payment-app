import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Transaction } from './entities/transaction.entity';
import { Product } from '../products/entities/product.entity';
import { Customer } from '../customers/entities/customer.entity';
import { Delivery } from '../deliveries/entities/delivery.entity';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';
import { TransactionAdapter } from '../infrastructure/persistence/transaction.adapter';
import { ProductAdapter } from '../infrastructure/persistence/product.adapter';
import { CustomerAdapter } from '../infrastructure/persistence/customer.adapter';
import { DeliveryAdapter } from '../infrastructure/persistence/delivery.adapter';
import { WompiPaymentAdapter } from '../infrastructure/adapters/wompi-payment.adapter';
import { CreatePaymentUseCase } from '../core/usecases/create-payment.usecase';
import { ProductsModule } from '../products/products.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Transaction, Product, Customer, Delivery]),
    ProductsModule,
  ],
  controllers: [TransactionsController],
  providers: [
    TransactionsService,
    TransactionAdapter,
    ProductAdapter,
    CustomerAdapter,
    DeliveryAdapter,
    WompiPaymentAdapter,
    CreatePaymentUseCase,
  ],
  exports: [TransactionsService, TransactionAdapter],
})
export class TransactionsModule {}
