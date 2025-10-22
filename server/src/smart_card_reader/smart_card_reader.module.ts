import { Module } from '@nestjs/common';
import { SmartCardReaderService } from './smart_card_reader.service';
import { NfcModule } from '@/nfc/nfc.module';
import { SystemModule } from '@/system/system.module';
import { ApiModule } from '@/api/api.module';
import { EventsModule } from '@/events/events.module';

@Module({
  imports: [NfcModule, SystemModule, ApiModule, EventsModule],
  providers: [SmartCardReaderService],
  exports: [SmartCardReaderService],
})
export class SmartCardReaderModule {}
