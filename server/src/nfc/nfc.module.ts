import { Module } from '@nestjs/common';
import { NfcGateway } from './nfc.gateway';

@Module({
  providers: [NfcGateway],
  exports: [NfcGateway],
})
export class NfcModule {}
