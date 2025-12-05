import { Inject, Injectable, OnModuleInit } from '@nestjs/common';

@Injectable()
export class ProductProducerService implements OnModuleInit{

    constructor(
        @Inject('KAFKA_PRODUCT_CLIENT') private readonly kafkaClient: any,
    ) {}
    

    // initialize the kafka client setup
    async onModuleInit() {
        await this.kafkaClient.connect();
    }

    async emitCreateProductEvent(product: any) {
        // Logic to emit product creation event to Kafka
        console.log('Emitting product creation event to Kafka:', product);
        // Here you would typically use a Kafka producer to send the message
        await this.kafkaClient.emit('product.created', product);
    }

    
}
