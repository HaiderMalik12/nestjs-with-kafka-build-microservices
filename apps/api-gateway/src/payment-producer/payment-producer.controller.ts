import { Body, Controller, Post } from '@nestjs/common';
import { PaymentProducerService } from './payment-producer.service';
import { CreatePaymentDTO } from '../dtos/create-payment.dto';

@Controller('payments')
export class PaymentProducerController {
  constructor(
    private readonly paymentProducerService: PaymentProducerService,
  ) {}

  @Post()
  async createPayment(@Body() createPaymentDto: CreatePaymentDTO) {
    try {
      console.log('createPaymentDTO', createPaymentDto);
      return this.paymentProducerService.inititatePayment(createPaymentDto);
    } catch (error) {
      console.error('Error in createPayment controller:', error);
      throw error;
    }
  }
}
