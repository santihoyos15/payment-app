import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Delivery } from '../../deliveries/entities/delivery.entity';
import { DeliveryRepository } from '../../core/ports/delivery.repository.port';

@Injectable()
export class DeliveryAdapter implements DeliveryRepository {
  constructor(
    @InjectRepository(Delivery)
    private deliveryRepository: Repository<Delivery>,
  ) {}

  async create(delivery: Partial<Delivery>): Promise<Delivery> {
    const newDelivery = this.deliveryRepository.create(delivery);
    return this.deliveryRepository.save(newDelivery);
  }

  async findById(id: string): Promise<Delivery | null> {
    return this.deliveryRepository.findOne({ where: { id } });
  }

  async findByTransactionId(transactionId: string): Promise<Delivery | null> {
    return this.deliveryRepository.findOne({ where: { transactionId } });
  }

  async update(id: string, delivery: Partial<Delivery>): Promise<Delivery> {
    await this.deliveryRepository.update(id, delivery);
    return this.findById(id) as Promise<Delivery>;
  }
}
