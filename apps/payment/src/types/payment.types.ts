enum PaymentProvider {
  STRIPE = 'stripe',
  PAYPAL = 'paypal',
}
export class PaymentInitiatePayload {
  orderId: string;
  amount: number;
  currency?: string;
  provider: PaymentProvider;
}

export class PaymentInitiateResponse {
  paymentId: string;
  clientSecret: string;
  amount: number;
  currency: string;
  status: string;
}
