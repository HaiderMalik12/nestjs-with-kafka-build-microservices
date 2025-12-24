import { Body, Controller, InternalServerErrorException, Post } from '@nestjs/common';
import { OrderProducerService } from './order-producer.service';
import { CreateOrderDTO } from '../dtos/create-order.dto';

@Controller('orders')
export class OrderProducerController {
    constructor(
        private readonly orderProducerService: OrderProducerService
    ) {}    

    @Post()
   async  createOrder(
        @Body() createOrderDto: CreateOrderDTO
    ) {
        try {
            await this.orderProducerService.sendOrderCreationMessage(createOrderDto);
            return { message: 'Order created successfully' };
        } catch (error) {
             console.error('Error creating order:', error);
             throw new InternalServerErrorException('Failed to create order');
        }
    }
}
