import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Delivery } from './entities/delivery.entity';
import { DeliveryAdapter } from '../infrastructure/persistence/delivery.adapter';

@Module({
  imports: [TypeOrmModule.forFeature([Delivery])],
  providers: [DeliveryAdapter],
  exports: [DeliveryAdapter],
})
export class DeliveriesModule {}
