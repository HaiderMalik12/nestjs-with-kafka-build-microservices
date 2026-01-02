import {
  Body,
  Controller,
  InternalServerErrorException,
  Param,
  Post,
} from '@nestjs/common';
import { OrderProducerService } from './order-producer.service';
import { CreateOrderDTO } from '../dtos/create-order.dto';

@Controller('orders')
export class OrderProducerController {
  constructor(private readonly orderProducerService: OrderProducerService) {}

  @Post()
  async createOrder(@Body() createOrderDto: CreateOrderDTO) {
    try {
      const order =
        await this.orderProducerService.sendOrderCreationMessage(
          createOrderDto,
        );
      return order;
    } catch (error) {
      console.error('Error creating order:', error);
      throw new InternalServerErrorException('Failed to create order');
    }
  }

  @Post('cancel/:id')
  async cancelOrder(@Param('id') id: string) {
    try {
      await this.orderProducerService.sendOrderCancellationMessage(id);
      return { message: 'Order cancelled successfully' };
    } catch (error) {
      console.error('Error cancelling order:', error);
      throw new InternalServerErrorException('Failed to cancel order');
    }
  }
}
