import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer } from './entities/customer.entity';
import { CustomerAdapter } from '../infrastructure/persistence/customer.adapter';

@Module({
  imports: [TypeOrmModule.forFeature([Customer])],
  providers: [CustomerAdapter],
  exports: [CustomerAdapter],
})
export class CustomersModule {}
