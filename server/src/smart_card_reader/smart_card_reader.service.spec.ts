import { Test, TestingModule } from '@nestjs/testing';
import { SmartCardReaderService } from './smart_card_reader.service';

describe('SmartCardService', () => {
  let service: SmartCardReaderService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SmartCardReaderService],
    }).compile();

    service = module.get<SmartCardReaderService>(SmartCardReaderService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
