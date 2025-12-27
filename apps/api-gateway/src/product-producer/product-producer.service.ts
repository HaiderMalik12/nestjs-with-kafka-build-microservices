import {
  Inject,
  Injectable,
  InternalServerErrorException,
  OnModuleInit,
} from '@nestjs/common';
import { UpdateProductDTO } from '../dtos/update-product.dto';
import { CreateProductDTO } from '../dtos/create-product.dto';

@Injectable()
export class ProductProducerService implements OnModuleInit {
  constructor(
    @Inject('KAFKA_PRODUCT_CLIENT') private readonly kafkaClient: any,
  ) {}
  // initialize the kafka client setup
  async onModuleInit() {
    await this.kafkaClient.connect();
  }

  async emitCreateProductEvent(product: CreateProductDTO) {
    try {
      await this.kafkaClient.emit('product.created', product);
    } catch (error) {
      console.error('Error emitting product creation event:', error);
      throw new InternalServerErrorException(
        'Failed to emit product creation event',
      );
    }
  }

  async emitDeleteProduct(id: string) {
    try {
      await this.kafkaClient.emit('product.deleted', id);
    } catch (error) {
      console.error('Error emitting product deletion event:', error);
      throw new InternalServerErrorException(
        'Failed to emit product deletion event',
      );
    }
  }
  async emitUpdateProduct(
    productId: string,
    updateProductDTO: UpdateProductDTO,
  ) {
    try {
      await this.kafkaClient.emit('product.updated', {
        ...updateProductDTO,
        id: productId,
      });
    } catch (error) {
      console.error('Error emitting product update event:', error);
      throw new InternalServerErrorException(
        'Failed to emit product update event',
      );
    }
  }
}
