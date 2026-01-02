import { Inject, Module, OnModuleInit } from '@nestjs/common';
import { ApiGatewayController } from './api-gateway.controller';
import { ApiGatewayService } from './api-gateway.service';
import { ClientKafka, ClientsModule, Transport } from '@nestjs/microservices';
import { ProductProducerController } from './product-producer/product-producer.controller';
import { ProductProducerService } from './product-producer/product-producer.service';
import { OrderProducerService } from './order-producer/order-producer.service';
import { OrderProducerController } from './order-producer/order-producer.controller';
import { PaymentProducerController } from './payment-producer/payment-producer.controller';
import { PaymentProducerService } from './payment-producer/payment-producer.service';
import { StripeWebhookController } from './stripe-webhook/stripe-webhook.controller';

@Module({
  //IMPORT PRODUCT MICROSERVICE CLIENT HERE
  imports: [
    ClientsModule.register([
      {
        name: 'KAFKA_PRODUCT_CLIENT',
        transport: Transport.KAFKA,
        options: {
          client: {
            brokers: ['localhost:9092'],
          },
          consumer: {
            groupId: 'product-consumer-group',
          },
        },
      },
      {
        name: 'KAFKA_ORDER_CLIENT',
        transport: Transport.KAFKA,
        options: {
          client: {
            brokers: ['localhost:9092'],
          },
          consumer: {
            groupId: 'order-consumer-group',
          },
        },
      },
      {
        name: 'KAFKA_PAYMENT_CLIENT',
        transport: Transport.KAFKA,
        options: {
          client: {
            brokers: ['localhost:9092'],
          },
          consumer: {
            groupId: 'payment-consumer-group',
          },
        },
      },
    ]),
  ],
  controllers: [
    ApiGatewayController,
    ProductProducerController,
    OrderProducerController,
    PaymentProducerController,
    StripeWebhookController,
  ],
  providers: [ApiGatewayService, ProductProducerService, OrderProducerService, PaymentProducerService],
})
export class ApiGatewayModule implements OnModuleInit {
  constructor(
    @Inject('KAFKA_PAYMENT_CLIENT') private readonly paymentClient: ClientKafka,
  ) {}
  onModuleInit() {
    this.paymentClient.subscribeToResponseOf('payment.initiate');
    this.paymentClient.connect();
  }
}
