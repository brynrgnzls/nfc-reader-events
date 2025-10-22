import connectToCard from '@/libs/connectToCard';
import readCardUID from '@/libs/readCardUID';
import safeDisconnect from '@/libs/safeDisconnect';
import { ConflictException, Injectable, OnModuleInit } from '@nestjs/common';
import pcsclite, { PCSCLite, Reader } from 'pcsclite';

import { NfcGateway } from '@/nfc/nfc.gateway';
import { cardDataScema } from './smart_card_schema';
import { SystemService } from '@/system/system.service';
import axios, { AxiosResponse } from 'axios';
import { ApiService } from '@/api/api.service';
import { EventsService } from '@/events/events.service';

@Injectable()
export class SmartCardReaderService implements OnModuleInit {
  private pcsc: PCSCLite | null = null;
  private isReinitializing = false;
  private readerStates = new Map<string, { sessionActive: boolean }>();
  private cardReaderDiscLoggerIntervalId: NodeJS.Timeout | null = null;

  constructor(
    private readonly nfcGateway: NfcGateway,
    private readonly systemService: SystemService,
    private readonly eventService: EventsService,
    private readonly apiService: ApiService,
  ) {}

  onModuleInit() {
    this.initializePcsc();

    process.on('uncaughtException', (err) => {
      if (err.message?.includes('SCardGetStatusChange')) {
        console.warn('⚠️  Ignored Smart Card service crash:', err.message);
        return;
      }
      console.error('🚨 Uncaught Exception:', err);
    });
  }

  private initializePcsc(): void {
    console.log('🔄 Initializing PCSC...');

    if (this.pcsc) {
      try {
        this.pcsc.removeAllListeners();
      } catch (error) {}
      this.pcsc = null;
    }

    this.isReinitializing = false;

    this.pcsc = pcsclite();

    this.pcsc.on('reader', (reader) => {
      this.handleReader(reader);
    });

    this.pcsc.on('error', (error) => {
      console.error('🔴 PCSC error:', error);
      this.nfcGateway.emitSmartCardReaderError('PCSC error: ' + error.message);

      if (!this.isReinitializing) {
        this.isReinitializing = true;
        console.log('♻️ Reinitializing PCSC in 3 seconds...');
        setTimeout(() => this.initializePcsc(), 3000);
      }
    });

    if (!this.cardReaderDiscLoggerIntervalId) {
      this.cardReaderDiscLoggerIntervalId = setInterval(() => {
        if (this.pcsc === null || this.readerStates.size === 0) {
          console.error('🔴 No card readers detected!');
        }
      }, 3000);
    } else clearInterval(this.cardReaderDiscLoggerIntervalId);
  }

  private handleReader(reader: Reader) {
    if (reader.name.includes('SAM')) {
      console.log('🚫 Skipping SAM slot:', reader.name);
      return;
    }

    console.log('💳 Using reader:', reader.name);
    this.nfcGateway.emitReaderConnect(reader.name);
    this.readerStates.set(reader.name, { sessionActive: false });

    reader.on('status', async (status) => {
      const stateForReader = this.readerStates.get(reader.name);

      try {
        const prevState = reader.state;
        const changes = status.state ^ prevState;

        if (!stateForReader) {
          console.warn('No state for reader:', reader.name);
          return;
        }

        const isCardInserted =
          changes & reader.SCARD_STATE_PRESENT &&
          status.state & reader.SCARD_STATE_PRESENT;
        const isCardRemoved =
          changes & reader.SCARD_STATE_EMPTY &&
          status.state & reader.SCARD_STATE_EMPTY;

        if (isCardInserted && !stateForReader.sessionActive) {
          console.log('⚡ Detected card insert — connecting...');

          stateForReader.sessionActive = true;

          try {
            await safeDisconnect(reader);
            const protocol = await connectToCard(reader);
            const uid = await readCardUID(reader, protocol);

            this.handleReadData({ uid });
          } catch (error) {
            const err = error as Error;
            if (
              err.message != null &&
              err.message.includes(
                'A communications error with the smart card has been detected. Retry the operation.',
              )
            )
              this.nfcGateway.emitReadError('Card was tapped too fast');
            console.error('Service Error:', error);
          } finally {
            try {
              await safeDisconnect(reader);
            } catch (e) {
              console.log('Safe Disconnect Error');
            }
          }
        }

        if (isCardRemoved && stateForReader.sessionActive) {
          stateForReader.sessionActive = false;

          try {
            await safeDisconnect(reader);
          } catch (err) {
            console.warn('Safe disconnect error:', err);
          }
        }

        reader.state = status.state;
      } catch (err) {
        console.error('Status handler error:', err);
        await safeDisconnect(reader);
      } finally {
        if (stateForReader) {
          stateForReader.sessionActive = false;
        }
      }
    });

    reader.on('error', (error) => {
      console.error(`🔴 Reader error (${reader.name}):`, error);
      this.nfcGateway.emitSmartCardReaderError(
        `Reader Error (${reader.name}): ` + error.message,
      );
    });

    reader.on('end', () => {
      console.log(`🔌 Reader ended: ${reader.name}`);
      this.nfcGateway.emitReaderDisconnect(reader.name);
      reader.removeAllListeners();
      this.readerStates.delete(reader.name);

      if (!this.isReinitializing) {
        this.isReinitializing = true;
        console.log('♻️  Reinitializing PCSC in 3 seconds...');
        setTimeout(() => {
          this.pcsc = null;
          this.initializePcsc();
        }, 3000);
      }
    });
  }

  private async handleReadData(data: { uid: string }) {
    const cardDataValidation = cardDataScema.safeParse({
      uid: data.uid,
    });

    if (!cardDataValidation.success) {
      console.error('⚠️ Unable to Read Card Uid');
      return this.nfcGateway.emitSmartCardReaderError(
        `Unable to Read card uid`,
      );
    }

    this.nfcGateway.emitCardUid(data.uid);

    const systemRecord = await this.systemService.getSystemRecord();
    const events = await this.eventService.findEventsInScanningWindow();

    if (!systemRecord.bp_token) {
      console.error('❌ Missing Credentials try to log in again');
      return this.nfcGateway.emitSmartCardReaderError(
        'Missing Credentials try to log in again',
      );
    }

    if (!systemRecord.access_token) {
      console.error('❌ Missing Credentials try to log in again');
      return this.nfcGateway.emitSmartCardReaderError(
        'Missing Credentials try to log in again',
      );
    }

    events.map(async (event) => {
      try {
        const response: AxiosResponse = await axios.post(
          `https://bataeno-pass-events.bataan.gov.ph/api/events/${event.uuid}/nfc-reader`,
          {
            bp_token: systemRecord.bp_token,
            card_number: data.uid,
          },
          {
            headers: {
              Authorization: `Bearer ${systemRecord.access_token}`,
            },
          },
        );
        if (response.status === 200)
          this.nfcGateway.emitSuccessfulRead(data.uid, event.name!);
      } catch (error) {
        console.error(
          `❌ Error scanning Card UID ${data.uid} for event ${event.name}:`,
          error,
        );
        this.nfcGateway.emitFailureRead(data.uid, event.name!);
      }
    });
  }
}
