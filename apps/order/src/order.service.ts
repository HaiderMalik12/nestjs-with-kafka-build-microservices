import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { ClientKafka } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { Prisma } from '@prisma/client';
import { OrderStatus } from './generated/prisma-client';

interface CreateOrderItemPayload {
  productId: string;
  quantity: number;
}

interface CreateOrderPayload {
  items: CreateOrderItemPayload[];
}

interface ProductSnapshot {
  id: string;
  name: string;
  price: number;
  stock: number;
}
@Injectable()
export class OrderService implements OnModuleInit {
  constructor(
    private readonly prismaService: PrismaService,
    @Inject('PRODUCT_SERVICE_CLIENT')
    private readonly productClient: ClientKafka,
  ) {}

  async onModuleInit() {
    this.productClient.subscribeToResponseOf('product.batchFetch');
    this.productClient.subscribeToResponseOf('product.decrementStock');
    this.productClient.subscribeToResponseOf('product.incrementStock');
    await this.productClient.connect();
  }
  async createOrder(payload: any) {
    try {
      const products = await this.fetchProducts(
        payload.items.map((item) => item.productId),
      );

      console.log('Order creation payload received:', payload);
      console.log('Fetched products for order creation:', products);
      await this.decrementStock(payload.items);

      const order = await this.prismaService.$transaction(async (tx) => {
        const orderRecord = await tx.order.create({
          data: {
            totalAmount: products.reduce((sum, prod) => {
              const item = payload.items.find(
                (i: CreateOrderItemPayload) => i.productId === prod.id,
              );
              return sum.add(
                new Prisma.Decimal(prod.price).mul(
                  item
                    ? new Prisma.Decimal(item.quantity)
                    : new Prisma.Decimal(0),
                ),
              );
            }, new Prisma.Decimal(0)),
          },
        });

        console.log('Order record created:', orderRecord);
        const orderItemsData = products.map((product) => {
          const item = payload.items.find(
            (i: CreateOrderItemPayload) => i.productId === product.id,
          );
          return {
            orderId: orderRecord.id,
            productId: product.id,
            quantity: item ? item.quantity : 0,
            unitPriceAtOrder: new Prisma.Decimal(product.price),
            productNameAtOrder: product.name,
          };
        });

        await tx.orderItem.createMany({ data: orderItemsData });
        console.log('Order created with items successfully');

        return orderRecord;
      });
      return order;
    } catch (error) {
      console.error('Error fetching product data:', error);
      try {
        await this.incrementStock(payload.items);
      } catch (incError) {
        console.error(
          'Error incrementing stock after failed order creation:',
          incError,
        );
      }
      throw new Error('Failed to fetch product data');
    }
  }

  async cancelOrder(payload: { id: string }) {
    try {
      const order = await this.prismaService.order.findUniqueOrThrow({
        where: { id: payload.id },
        include: { items: true },
      });
      console.log('Order to cancel:', order);
      if (order.status === OrderStatus.CANCELED) {
        throw new BadRequestException('Order is already canceled');
      }
      return this.prismaService.$transaction(async (tx) => {
        const canceledOrder = await tx.order.update({
          where: { id: payload.id },
          data: { status: OrderStatus.CANCELED },
        });
        await this.incrementStock(
          (await order).items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        );
        return canceledOrder;
      });
    } catch (error) {
      console.error('Error cancelling order:', error);
      throw error;
    }
  }
  incrementStock(items: { productId: string; quantity: number }[]) {
    return firstValueFrom(
      this.productClient.send('product.incrementStock', { items }),
    );
  }
  async decrementStock(
    items: { productId: string; quantity: number }[],
  ): Promise<any> {
    return firstValueFrom(
      this.productClient.send('product.decrementStock', { items }),
    );
  }
  getHello(): string {
    return 'Hello World!';
  }

  private async fetchProducts(
    productIds: string[],
  ): Promise<ProductSnapshot[]> {
    return firstValueFrom(
      this.productClient.send<ProductSnapshot[]>('product.batchFetch', {
        ids: productIds,
      }),
    );
  }
  async markOrderAsPaid(orderId: string, status: OrderStatus) {
    const order = await this.prismaService.order.findUniqueOrThrow({
      where: { id: orderId },
    });

    if (order.status === OrderStatus.PAID) {
      throw new NotFoundException('Order is already marked as paid');
    }

    if (order.status === OrderStatus.CANCELED) {
      throw new BadRequestException('Cannot mark a canceled order as paid');
    }

    return this.prismaService.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.PAID },
    });
  }

  async cancelOrderAndReleaseStock(orderId: string, status: OrderStatus) {
    const order = await this.prismaService.order.findUniqueOrThrow({
      where: { id: orderId },
      include: { items: true },
    });

    if (order.status === OrderStatus.CANCELED) {
      throw new BadRequestException('Order is already canceled');
    }

    if (order.status === OrderStatus.PAID) {
      throw new BadRequestException('Cannot cancel a paid order');
    }

    return this.prismaService.$transaction(async (tx) => {
      try {
        const canceledOrder = await tx.order.update({
          where: { id: orderId },
          data: { status: status },
        });

        await this.incrementStock(
          order.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        );

        return canceledOrder;
      } catch (error) {
        console.error('Error canceling order:', error);
        throw error;
      }
    });
  }
}
