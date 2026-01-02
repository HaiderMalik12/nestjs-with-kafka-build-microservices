import { Inject, Injectable } from '@nestjs/common';
import { CreatePaymentDTO } from '../dtos/create-payment.dto';
import { firstValueFrom } from 'rxjs';
import { ClientKafka } from '@nestjs/microservices';

@Injectable()
export class PaymentProducerService {
  constructor(
    @Inject('KAFKA_PAYMENT_CLIENT') private readonly paymentClient: ClientKafka,
  ) {}
  inititatePayment(dto: CreatePaymentDTO) {
    console.log('payemt producer service', dto);
    return firstValueFrom(
      this.paymentClient.send('payment.initiate', {
        orderId: dto.orderId,
        amount: dto.amount,
        currency: dto.currency,
        provider: dto.provider,
      }),
    );
  }
}
