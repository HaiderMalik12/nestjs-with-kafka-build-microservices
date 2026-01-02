import { Test, TestingModule } from '@nestjs/testing';
import { PaymentProducerController } from './payment-producer.controller';

describe('PaymentProducerController', () => {
  let controller: PaymentProducerController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PaymentProducerController],
    }).compile();

    controller = module.get<PaymentProducerController>(PaymentProducerController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
