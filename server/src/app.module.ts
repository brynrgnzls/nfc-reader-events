import { Module } from '@nestjs/common';
import { AppController } from './app.controller';

import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { ConfigModule } from '@nestjs/config';
import { AppService } from './app.service';
import { RefreshTokenModule } from './refresh-token/refresh-token.module';
import { NfcModule } from './nfc/nfc.module';
import { SmartCardReaderModule } from './smart_card_reader/smart_card_reader.module';
import { ApiModule } from './api/api.module';
import { SystemModule } from './system/system.module';
import { NfcGateway } from './nfc/nfc.gateway';
import { EventsModule } from './events/events.module';

@Module({
  imports: [
    AuthModule,
    DatabaseModule,
    ConfigModule.forRoot(),
    RefreshTokenModule,
    NfcModule,
    SmartCardReaderModule,
    ApiModule,
    SystemModule,
    NfcGateway,
    EventsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
