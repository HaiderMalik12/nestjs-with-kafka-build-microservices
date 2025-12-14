import { Injectable } from '@nestjs/common';
import { CreateProductDTO } from 'apps/api-gateway/src/dtos/create-product.dto';
import { UpdateProductDTO } from 'apps/api-gateway/src/dtos/update-product.dto';
import { PrismaService } from './prisma.service';

@Injectable()
export class ProductService {
  constructor(
    private prisma: PrismaService
  ) {}
 async deleteProduct(payload: { id: string; }) {
    return this.prisma.product.delete({
      where: { id: payload.id },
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

}
