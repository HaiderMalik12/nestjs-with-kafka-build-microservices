import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { CreateOrderDTO } from '../dtos/create-order.dto';
import { catchError, firstValueFrom, throwError, timeout } from 'rxjs';
import { ClientKafka } from '@nestjs/microservices';

@Injectable()
export class OrderProducerService implements OnModuleInit {
  constructor(
    // Inject Kafka producer client here
    @Inject('KAFKA_ORDER_CLIENT') private readonly orderClient: ClientKafka,
  ) {}

  async onModuleInit() {
    this.orderClient.subscribeToResponseOf('order.create');
    this.orderClient.subscribeToResponseOf('order.cancel');
    await this.orderClient.connect();
  }
  sendOrderCreationMessage(payload: CreateOrderDTO) {
    try {
      // Logic to send message to Kafka topic
      return firstValueFrom(
        this.orderClient.send('order.create', payload).pipe(
          timeout(5000),
          catchError((err) => {
            console.error('Error sending order creation message:', err);
            return throwError(
              () => new Error('Error sending order creation message'),
            );
          }),
        ),
      );
    } catch (error) {
      throw error;
    }
  }

  sendOrderCancellationMessage(id: string) {
    try {
      // Logic to send message to Kafka topic
      return firstValueFrom(
        this.orderClient.send('order.cancel', { id }).pipe(
          timeout(5000),
          catchError((err) => {
            console.error('Error sending order cancellation message:', err);
            return throwError(
              () => new Error('Error sending order cancellation message'),
            );
          }),
        ),
      );
    } catch (error) {
      throw error;
    }
  }
}
