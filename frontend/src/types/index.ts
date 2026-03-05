export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  deliveryFee: number;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  documentNumber?: string;
}

export interface Delivery {
  id: string;
  address: string;
  city: string;
  department: string;
  notes?: string;
  status: string;
  customerId: string;
  transactionId: string;
}

export interface Transaction {
  id: string;
  reference: string;
  customerId: string;
  productId: string;
  quantity: number;
  amount: number;
  baseFee: number;
  deliveryFee: number;
  totalAmount: number;
  status: 'PENDING' | 'APPROVED' | 'DECLINED' | 'VOIDED';
  wompiTransactionId?: string;
  paymentMethodType?: string;
  cardLastFour?: string;
  cardBrand?: string;
  errorMessage?: string;
  createdAt: string;
}

export interface CreateTransactionDto {
  productId: string;
  quantity: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerDocument?: string;
  cardNumber: string;
  cardExpMonth: string;
  cardExpYear: string;
  cardCvv: string;
  cardHolder: string;
  installments?: number;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryDepartment: string;
  deliveryNotes?: string;
}

export interface PaymentResult {
  transaction: Transaction;
  delivery: Delivery;
}

export interface CheckoutState {
  selectedProduct: Product | null;
  quantity: number;
  customerInfo: {
    name: string;
    email: string;
    phone: string;
    document?: string;
  };
  cardInfo: {
    number: string;
    expMonth: string;
    expYear: string;
    cvv: string;
    holder: string;
  };
  deliveryInfo: {
    address: string;
    city: string;
    department: string;
    notes?: string;
  };
  currentStep: number;
  isProcessing: boolean;
  lastTransactionResult: PaymentResult | null;
  error: string | null;
}
