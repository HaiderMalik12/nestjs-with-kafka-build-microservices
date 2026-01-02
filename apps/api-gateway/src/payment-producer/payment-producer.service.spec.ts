import { Test, TestingModule } from '@nestjs/testing';
import { PaymentProducerService } from './payment-producer.service';

describe('PaymentProducerService', () => {
  let service: PaymentProducerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PaymentProducerService],
    }).compile();

    service = module.get<PaymentProducerService>(PaymentProducerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
