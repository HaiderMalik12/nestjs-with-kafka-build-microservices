import { Body, Controller, Delete, Param, Post, Put } from '@nestjs/common';
import { ProductProducerService } from './product-producer.service';
import { CreateProductDTO } from '../dtos/create-product.dto';
import { UpdateProductDTO } from '../dtos/update-product.dto';

@Controller('products')
export class ProductProducerController {
    constructor(private readonly productProducerService: ProductProducerService) {}

    @Post()
    async createProduct(
        @Body() createProductDto: CreateProductDTO
    ) {

       await this.productProducerService.emitCreateProductEvent(createProductDto);
       return {
        message: 'Product creation event emitted',
        product: createProductDto 
       }
    }

    @Put(':id')
    async updateProduct(
        @Param('id') productId: string,
        @Body() updateProductDTO: UpdateProductDTO
    ) {

       await this.productProducerService.emitUpdateProduct(productId, updateProductDTO);
       return {
        message: 'Product updated event emitted',
        product: {...updateProductDTO, id: productId} 
       }
    }

    @Delete(':id')
    async deleteProduct(
        @Param('id') id: string,
    ) {

       await this.productProducerService.emitDeleteProduct(id);
       return {
        message: 'Product deleted event emitted',
        id
       }
    }
}
