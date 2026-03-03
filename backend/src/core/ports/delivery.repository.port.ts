import { Delivery } from '../../deliveries/entities/delivery.entity';

export interface DeliveryRepository {
  create(delivery: Partial<Delivery>): Promise<Delivery>;
  findById(id: string): Promise<Delivery | null>;
  findByTransactionId(transactionId: string): Promise<Delivery | null>;
  update(id: string, delivery: Partial<Delivery>): Promise<Delivery>;
}
