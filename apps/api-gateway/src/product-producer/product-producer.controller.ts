import { Controller, Post } from '@nestjs/common';
import { ProductProducerService } from './product-producer.service';

@Controller('products')
export class ProductProducerController {
    constructor(private readonly productProducerService: ProductProducerService) {}

    // Define endpoints to produce product messages to Kafka here
    @Post()
    async createProduct() {
        const newProduct =  {
            id: Math.floor(Math.random() * 1000),
            name: 'Sample Product',
            price: parseFloat((Math.random() * 100).toFixed(2)),
        }
       await this.productProducerService.emitCreateProductEvent(newProduct);
       return {
        message: 'Product creation event emitted',
        product: newProduct 
       }
    }
}
