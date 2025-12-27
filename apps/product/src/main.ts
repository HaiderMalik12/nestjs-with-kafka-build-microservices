import { NestFactory } from '@nestjs/core';
import { ProductModule } from './product.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), 'apps/product/.env') , override: true });
async function bootstrap() {
  
    console.log('PRODUCT SERVICE - DB URL', process.env.DATABASE_URL);
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(ProductModule, {
    transport: Transport.KAFKA,
    options: {
      client: {
        brokers: ['localhost:9092'],
      },
      consumer: {
        groupId: 'product-service-consumer',
      }
    }
  })
  await app.listen();
  console.log('Product service is running at Microservices mode')
}
bootstrap();
