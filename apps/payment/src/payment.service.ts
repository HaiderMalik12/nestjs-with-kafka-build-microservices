import {
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { PaymentInitiatePayload } from './types/payment.types';
import { ClientKafka } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from './prisma/prisma.service';
import { PaymentStatus } from './generated/prisma-client';

@Injectable()
export class PaymentService {
  private readonly stripe: Stripe;
  private readonly defaultCurrency: string;
  private readonly webhookSecret: string;
  private readonly defaultProvider = 'stripe';
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    @Inject('PAYMENT_EVENTS_CLIENT')
    private readonly paymentEventsClient: ClientKafka,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const stripeApiKey = this.config.get<string>('STRIPE_SECRET_KEY');

    if (!stripeApiKey) {
      throw new Error(
        'STRIPE_SECRET_KEY is not defined in environment variables',
      );
    }

    // Initialize Stripe or other payment providers here with the api key
    this.stripe = new Stripe(stripeApiKey, {
      apiVersion: '2025-12-15.clover',
    });

    this.defaultCurrency = this.config.get<string>('DEFAULT_CURRENCY') || 'usd';

    this.webhookSecret = this.config.get<string>('STRIPE_WEBHOOK_SECRET') || '';

    if (!this.webhookSecret) {
      throw new Error(
        'STRIPE_WEBHOOK_SECRET is not defined in environment variables',
      );
    }
  }

  getHello(): string {
    return 'Hello World!';
  }
  async initiateStripePayment(payload: PaymentInitiatePayload) {
    // create a stripe payment intent here using stripe sdk
    this.logger.log(
      `Initiating payment for order ${payload.orderId} with amount ${payload.amount} ${payload.currency || this.defaultCurrency} via ${payload.provider || this.defaultProvider}`,
    );
    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: payload.amount,
        currency: payload.currency || this.defaultCurrency,
        metadata: {
          orderId: payload.orderId,
        },
      });

      this.logger.log(
        `Payment intent created for order ${payload.orderId} with id ${paymentIntent.id}`,
      );

      const payment = await this.prisma.payment.create({
        data: {
          orderId: payload.orderId,
          amount: payload.amount,
          currency: payload.currency || this.defaultCurrency,
          status: PaymentStatus.PENDING,
          provider: payload.provider || this.defaultProvider,
          stripePaymentIntentId: paymentIntent.id,
          clientSecret: paymentIntent.client_secret ?? null,
        },
      });

      console.log('Payment record created:', payment);

      if (!paymentIntent.client_secret) {
        this.logger.error(
          `Stripe payment intent client secret is null for order id ${payload.orderId} `,
        );
        throw new InternalServerErrorException(
          'Failed to create payment intent',
        );
      }

      return {
        paymentId: payment.id,
        clientSecret: paymentIntent.client_secret,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
      };
    } catch (error) {
      this.logger.error(
        `Error initiating payment for order ${payload.orderId}: ${error.message}`,
      );
      throw new InternalServerErrorException('Failed to create payment intent');
    }
  }

  handleStripeWebhook(
    rawBody: Buffer<ArrayBuffer>,
    signature: string | undefined,
  ) {
    if (!signature) {
      this.logger.error('Missing Stripe webhook signature');
      throw new InternalServerErrorException(
        'Missing Stripe webhook signature',
      );
    }
    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        this.webhookSecret,
      );
    } catch (err) {
      this.logger.error(
        `Stripe webhook signature verification failed: ${err.message}`,
      );
      throw new InternalServerErrorException(
        'Stripe webhook signature verification failed',
      );
    }

    this.logger.log(`Received Stripe webhook event: ${event.type}`);

    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        this.logger.log(
          `PaymentIntent for ${paymentIntent.amount} was successful!`,
        );
        // Update payment status in database
        this.handlePaymemtIntentSucceeded(paymentIntent);
        break;
      case 'payment_intent.payment_failed':
        const failedPaymentIntent = event.data.object as Stripe.PaymentIntent;
        this.logger.log(
          `PaymentIntent for ${failedPaymentIntent.amount} failed.`,
        );
        // Update payment status in database
        this.handlePaymentIntentFailed(failedPaymentIntent);
        break;
      default:
        this.logger.log(`Unhandled event type: ${event.type}`);
    }
  }
  async handlePaymemtIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
    this.logger.log('PaymentIntent Succeeded called....', paymentIntent);
    const stripeId = paymentIntent.id;
    const payment = await this.prisma.payment.findFirst({
      where: {
        stripePaymentIntentId: stripeId,
      },
    });
    if (!payment) {
      this.logger.error(`Payment with Stripe ID ${stripeId} not found`);
      return;
    }
    if (payment.status === PaymentStatus.SUCCEEDED) {
      this.logger.log(
        `Payment ${payment.id} already succeeded - skipping update`,
      );
      return;
    }

    const updatedPayment = await this.prisma.payment.update({
      where: { id: payment.id },
      data: { status: PaymentStatus.SUCCEEDED },
    });

    this.logger.log(`Payment ${payment.id} marked as succeeded`);

    const eventPayload = {
      paymentId: updatedPayment.id,
      orderId: updatedPayment.orderId,
      amount: updatedPayment.amount,
      currency: updatedPayment.currency,
      provider: updatedPayment.provider,
      stripePaymentIntentId: updatedPayment.stripePaymentIntentId,
      status: updatedPayment.status,
    };
    //Emit Kafka event
    this.paymentEventsClient.emit('payment.succeeded', eventPayload);
  }
  async handlePaymentIntentFailed(failedPaymentIntent: Stripe.PaymentIntent) {
    const stripeId = failedPaymentIntent.id;
    const payment = await this.prisma.payment.findFirst({
      where: {
        stripePaymentIntentId: stripeId,
      },
    });
    if (!payment) {
      this.logger.error(`Payment with Stripe ID ${stripeId} not found`);
      return;
    }

    if (payment.status === PaymentStatus.FAILED) {
      this.logger.log(`Payment ${payment.id} already failed - skipping update`);
      return;
    }

    const updatedPayment = await this.prisma.payment.update({
      where: { id: payment.id },
      data: { status: PaymentStatus.FAILED },
    });

    this.logger.log(`Payment ${payment.id} marked as failed`);

    const eventPayload = {
      paymentId: updatedPayment.id,
      orderId: updatedPayment.orderId,
      amount: updatedPayment.amount,
      currency: updatedPayment.currency,
      provider: updatedPayment.provider,
      stripePaymentIntentId: updatedPayment.stripePaymentIntentId,
      status: updatedPayment.status,
    };
    //Emit Kafka event
    this.paymentEventsClient.emit('payment.failed', eventPayload);
  }
}
