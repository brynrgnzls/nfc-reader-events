import { Test, TestingModule } from '@nestjs/testing';
import { NfcGateway } from './nfc.gateway';
import { NfcService } from './nfc.service';

describe('NfcGateway', () => {
  let gateway: NfcGateway;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NfcGateway, NfcService],
    }).compile();

    gateway = module.get<NfcGateway>(NfcGateway);
  });

  it('should be defined', () => {
    expect(gateway).toBeDefined();
  });
});
