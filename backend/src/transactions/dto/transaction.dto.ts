import { IsString, IsNumber, IsEmail, IsOptional, Min, IsUUID } from 'class-validator';

export class CreateTransactionDto {
  @IsUUID()
  productId: string;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsString()
  customerName: string;

  @IsEmail()
  customerEmail: string;

  @IsString()
  customerPhone: string;

  @IsString()
  @IsOptional()
  customerDocument?: string;

  @IsString()
  cardNumber: string;

  @IsString()
  cardExpMonth: string;

  @IsString()
  cardExpYear: string;

  @IsString()
  cardCvv: string;

  @IsString()
  cardHolder: string;

  @IsNumber()
  @IsOptional()
  @Min(1)
  installments?: number;

  @IsString()
  deliveryAddress: string;

  @IsString()
  deliveryCity: string;

  @IsString()
  deliveryDepartment: string;

  @IsString()
  @IsOptional()
  deliveryNotes?: string;
}

export class TransactionResponseDto {
  id: string;
  reference: string;
  productId: string;
  quantity: number;
  amount: number;
  baseFee: number;
  deliveryFee: number;
  totalAmount: number;
  status: string;
  customerEmail: string;
  cardLastFour?: string;
  cardBrand?: string;
  errorMessage?: string;
  createdAt: Date;
}
