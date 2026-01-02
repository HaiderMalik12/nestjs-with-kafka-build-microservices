import { Controller, Inject, Post, Req } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import type { Request } from 'express';

@Controller('webhooks')
export class StripeWebhookController {
  constructor(
    @Inject('KAFKA_PAYMENT_CLIENT') private readonly paymentClient: ClientKafka,
  ) {}

  @Post('stripe')
  async handleStripeWebhook(@Req() req: Request) {
    console.log('webhhok called by stripe....');
    const rawbody = req.body as Buffer;
    const signature = req.headers['stripe-signature'] as string | undefined;

    this.paymentClient.emit('stripe.webhook', {
      rawbody: rawbody.toString('utf-8'),
      signature: signature,
    });
    return { received: true };
  }
}
