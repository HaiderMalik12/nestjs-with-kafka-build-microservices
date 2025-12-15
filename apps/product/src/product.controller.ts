import { Controller, Get } from '@nestjs/common';
import { ProductService } from './product.service';
import { MessagePattern } from '@nestjs/microservices';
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
}
