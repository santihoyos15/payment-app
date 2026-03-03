import { Customer } from '../../customers/entities/customer.entity';

export interface CustomerRepository {
  create(customer: Partial<Customer>): Promise<Customer>;
  findById(id: string): Promise<Customer | null>;
  findByEmail(email: string): Promise<Customer | null>;
  update(id: string, customer: Partial<Customer>): Promise<Customer>;
}
