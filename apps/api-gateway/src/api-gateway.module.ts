import { Module } from '@nestjs/common';
import { ApiGatewayController } from './api-gateway.controller';
import { ApiGatewayService } from './api-gateway.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ProductProducerController } from './product-producer/product-producer.controller';
import { ProductProducerService } from './product-producer/product-producer.service';
import { OrderProducerService } from './order-producer/order-producer.service';
import { OrderProducerController } from './order-producer/order-producer.controller';

@Module({
  //IMPORT PRODUCT MICROSERVICE CLIENT HERE
  imports: [
    ClientsModule.register([
    {
      name: 'KAFKA_PRODUCT_CLIENT',
      transport: Transport.KAFKA,
      options:{
        client: {
          brokers: ['localhost:9092'],
        },
        consumer: {
          groupId: 'product-consumer-group'
        }
      }
    },
    {
      name: 'KAFKA_ORDER_CLIENT',
      transport: Transport.KAFKA,
      options:{
        client: {
          brokers: ['localhost:9092'],
        },
        consumer: {
          groupId: 'order-consumer-group'
        }
      }
    }
    ])
  ],
  controllers: [ApiGatewayController, ProductProducerController, OrderProducerController],
  providers: [ApiGatewayService, ProductProducerService, OrderProducerService],
})
export class ApiGatewayModule {}
