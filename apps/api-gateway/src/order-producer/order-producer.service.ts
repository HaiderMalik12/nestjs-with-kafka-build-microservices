import { Inject, Injectable } from '@nestjs/common';
import { CreateOrderDTO } from '../dtos/create-order.dto';
import { catchError, firstValueFrom, throwError, timeout } from 'rxjs';
import { ClientKafka } from '@nestjs/microservices';

@Injectable()
export class OrderProducerService {

    constructor(
        // Inject Kafka producer client here
        @Inject('KAFKA_ORDER_CLIENT') private readonly orderClient: ClientKafka
        ) {}    
    sendOrderCreationMessage(payload: CreateOrderDTO) {
       try {
        // Logic to send message to Kafka topic
        return firstValueFrom(this.orderClient.send('order.create', payload).pipe(
            timeout(5000),  
            catchError((err) => {
               console.error('Error sending order creation message:', err);
                return throwError(() => new Error('Error sending order creation message'));
            })
        ));  
       } catch (error) {
        throw error;
       }
    }
}
