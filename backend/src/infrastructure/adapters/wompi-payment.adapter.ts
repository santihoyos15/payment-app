import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { WompiPaymentPort, WompiPaymentResult, CardTokenResult } from '../../core/ports/wompi-payment.port';
import { Ok, Err, Result, fromPromise } from '../../core/domain/rop';

@Injectable()
export class WompiPaymentAdapter implements WompiPaymentPort {
  private readonly client: AxiosInstance;
  private readonly publicKey: string;
  private readonly privateKey: string;
  private readonly integrityKey: string;
  private readonly baseUrl: string;

  constructor(private configService: ConfigService) {
    this.baseUrl = this.configService.get<string>(
      'WOMPI_SANDBOX_URL',
      'https://api-sandbox.co.uat.wompi.dev/v1',
    );
    this.publicKey = this.configService.get<string>(
      'WOMPI_PUBLIC_KEY',
      'pub_stagtest_g2u0HQd3ZMh05hsSgTS2lUV8t3s4mOt7',
    );
    this.privateKey = this.configService.get<string>(
      'WOMPI_PRIVATE_KEY',
      'prv_stagtest_5i0ZGIGiFcDQifYsXxvsny7Y37tKqFWg',
    );
    this.integrityKey = this.configService.get<string>(
      'WOMPI_INTEGRITY_KEY',
      'stagtest_integrity_nAIBuqayW70XpUqJS4qf4STYiISd89Fp',
    );

    this.client = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async getAcceptanceToken(): Promise<string> {
    try {
      const response = await this.client.get(`/merchants/${this.publicKey}`);
      return response.data.data.presigned_acceptance.acceptance_token;
    } catch (error) {
      console.error('Error getting acceptance token:', error);
      return 'acceptance_token_placeholder';
    }
  }

  async tokenizeCard(
    cardNumber: string,
    expMonth: string,
    expYear: string,
    cvc: string,
    cardHolder: string,
  ): Promise<CardTokenResult> {
    try {
      const response = await this.client.post('/tokens/cards', {
        number: cardNumber,
        exp_month: expMonth,
        exp_year: expYear,
        cvc: cvc,
        card_holder: cardHolder,
      }, {
        headers: {
          'Authorization': `Bearer ${this.publicKey}`,
        },
      });

      return {
        id: response.data.data.id,
        status: response.data.data.status,
      };
    } catch (error: any) {
      console.error('Error tokenizing card:', error.response?.data || error.message);
      return {
        status: 'ERROR',
      };
    }
  }

  async createTransaction(
    acceptanceToken: string,
    amountInCents: number,
    reference: string,
    customerEmail: string,
    cardToken: string,
    installments: number = 1,
  ): Promise<WompiPaymentResult> {
    const response = await this.client.post('/transactions', {
      acceptance_token: acceptanceToken,
      amount_in_cents: amountInCents,
      currency: 'COP',
      reference: reference,
      customer_email: customerEmail,
      payment_method: {
        type: 'CARD',
        token: cardToken,
        installments: installments,
      },
      payment_method_type: 'CARD',
    }, {
      headers: {
        'Authorization': `Bearer ${this.privateKey}`,
      },
    });

    const data = response.data.data;
    return {
      id: data.id,
      status: data.status,
      statusMessage: data.status_message,
      cardLastFour: data.payment_method?.extra?.last_four,
      cardBrand: data.payment_method?.extra?.brand,
    };
  }

  async getTransactionStatus(transactionId: string): Promise<WompiPaymentResult> {
    const response = await this.client.get(`/transactions/${transactionId}`);
    const data = response.data.data;

    return {
      id: data.id,
      status: data.status,
      statusMessage: data.status_message,
      cardLastFour: data.payment_method?.extra?.last_four,
      cardBrand: data.payment_method?.extra?.brand,
    };
  }
}
