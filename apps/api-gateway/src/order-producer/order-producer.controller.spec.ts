import { Test, TestingModule } from '@nestjs/testing';
import { OrderProducerController } from './order-producer.controller';

describe('OrderProducerController', () => {
  let controller: OrderProducerController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrderProducerController],
    }).compile();

    controller = module.get<OrderProducerController>(OrderProducerController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
