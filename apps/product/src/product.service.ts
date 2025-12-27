import { Injectable } from '@nestjs/common';
import { CreateProductDTO } from 'apps/api-gateway/src/dtos/create-product.dto';
import { UpdateProductDTO } from 'apps/api-gateway/src/dtos/update-product.dto';
import { PrismaService } from './prisma.service';

@Injectable()
export class ProductService {
  constructor(private prisma: PrismaService) {}

  async emitIncrementStockEvent(
    items: { productId: string; quantity: number }[],
  ) {
    try {
      for (const item of items) {
        await this.prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }
      return { message: 'Stock incremented successfully' };
    } catch (error) {
      console.error('Error incrementing stock:', error);
      throw error;
    }
  }
  async emitDecrementStockEvent(
    items: { productId: string; quantity: number }[],
  ) {
    try {
      for (const item of items) {
        await this.prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }
      return { message: 'Stock decremented successfully' };
    } catch (error) {
      console.error('Error decrementing stock:', error);
      throw error;
    }
  }
  async deleteProduct(productId) {
    return this.prisma.product.delete({
      where: { id: productId },
    });
  }
  async updateProduct(payload: UpdateProductDTO) {
    const { id, ...updateData } = payload;
    return this.prisma.product.update({
      where: { id },
      data: updateData,
    });
  }
  async createProduct(product: CreateProductDTO) {
    return this.prisma.product.create({
      data: {
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
      },
    });
  }

  async findAll() {
    return this.prisma.product.findMany();
  }

  async findOne(id: string) {
    return this.prisma.product.findUnique({
      where: { id },
    });
  }

  fetchProductsByIds(ids: string[]) {
    return this.prisma.product.findMany({
      where: {
        id: {
          in: ids,
        },
      },
    });
  }
}
