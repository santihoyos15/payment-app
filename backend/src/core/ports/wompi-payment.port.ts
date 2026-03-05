export interface WompiPaymentResult {
  id: string;
  status: 'APPROVED' | 'DECLINED' | 'VOIDED' | 'PENDING';
  statusMessage?: string;
  cardLastFour?: string;
  cardBrand?: string;
}

export interface CardTokenResult {
  id?: string;
  status: string;
}

export interface WompiPaymentPort {
  getAcceptanceToken(): Promise<string>;
  tokenizeCard(cardNumber: string, expMonth: string, expYear: string, cvc: string, cardHolder: string): Promise<CardTokenResult>;
  createTransaction(
    acceptanceToken: string,
    amountInCents: number,
    reference: string,
    customerEmail: string,
    cardToken: string,
    installments: number,
  ): Promise<WompiPaymentResult>;
  getTransactionStatus(transactionId: string): Promise<WompiPaymentResult>;
}
