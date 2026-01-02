import { Controller, Get } from '@nestjs/common';
import { OrderService } from './order.service';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { OrderStatus } from './generated/prisma-client';

@Controller()
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  getHello(): string {
    return this.orderService.getHello();
  }

  @MessagePattern('order.create')
  async createOrder(@Payload() payload: any) {
    console.log('Received order creation message:', payload);
    // Add your order creation logic here
    return this.orderService.createOrder(payload);
  }

  @MessagePattern('order.cancel')
  async cancelOrder(@Payload() payload: { id: string }) {
    console.log('Received order cancellation message:', payload);
    // Add your order cancellation logic here
    return this.orderService.cancelOrder(payload);
  }
  @MessagePattern('payment.succeeded')
  async handlePaymentSucceeded(
    @Payload() payload: { orderId: string; paymentId: string },
  ) {
    console.log('Received payment succeeded message:', payload);
    return this.orderService.markOrderAsPaid(payload.orderId, OrderStatus.PAID);
  }

  @MessagePattern('payment.failed')
  async handlePaymentFailed(
    @Payload() payload: { orderId: string; paymentId: string },
  ) {
    console.log('Received payment failed message:', payload);
    return this.orderService.cancelOrderAndReleaseStock(
      payload.orderId,
      OrderStatus.FAILED,
    );
  }
}
