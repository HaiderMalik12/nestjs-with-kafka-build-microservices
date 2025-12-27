import { Controller, Get } from '@nestjs/common';
import { ProductService } from './product.service';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CreateProductDTO } from 'apps/api-gateway/src/dtos/create-product.dto';
import { UpdateProductDTO } from 'apps/api-gateway/src/dtos/update-product.dto';

@Controller()
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @MessagePattern('product.created')
  handleProductCreatedMessage(product: CreateProductDTO) {
    return this.productService.createProduct(product);
  }

  @MessagePattern('product.updated')
  handleProductUpdatedMessage(payload: UpdateProductDTO) {
    return this.productService.updateProduct(payload);
  }

  @MessagePattern('product.deleted')
  handleProductDeletedMessage(productId: string) {
    return this.productService.deleteProduct(productId);
  }

  @MessagePattern('product.batchFetch')
  handleProductBatchFetchMessage(payload: { ids: string[] }) {
    return this.productService.fetchProductsByIds(payload.ids);
  }

  @MessagePattern('product.decrementStock')
  async decrementStock(
    @Payload() payload: { items: { productId: string; quantity: number }[] },
  ) {
    console.log('Decrement stock payload received:', payload);
    await this.productService.emitDecrementStockEvent(payload.items);
    return { message: 'Product stock decremented event emitted', payload };
  }

  @MessagePattern('product.incrementStock')
  async incrementStock(
    @Payload() payload: { items: { productId: string; quantity: number }[] },
  ) {
    await this.productService.emitIncrementStockEvent(payload.items);
    return { message: 'Product stock incremented event emitted', payload };
  }
}
