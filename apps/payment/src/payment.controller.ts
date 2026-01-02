import { Controller, Get } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { MessagePattern } from '@nestjs/microservices';
import { PaymentInitiatePayload } from './types/payment.types';

@Controller()
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Get()
  getHello(): string {
    return this.paymentService.getHello();
  }

  @MessagePattern('payment.initiate')
  async handleInitiatePayment(payload: PaymentInitiatePayload) {
    console.log('payload payment initiate event recevied', payload);
    return this.paymentService.initiateStripePayment(payload);
  }

  @MessagePattern('stripe.webhook')
  async handleStripeWebhook(payload: {
    rawbody: string;
    signature?: string | undefined;
  }) {
    const rawBuffer = Buffer.from(payload.rawbody, 'utf-8');
    return this.paymentService.handleStripeWebhook(
      rawBuffer,
      payload.signature,
    );
  }
}
