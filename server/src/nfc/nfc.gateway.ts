// chat.gateway.ts
import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { OnApplicationShutdown, Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import {
  SmartCardData,
  SmartCardReaderStatus,
} from '@/smart_card_reader/smart_card_reader.type';

@WebSocketGateway({ cors: true, transports: ['websocket'] })
export class NfcGateway
  implements OnGatewayConnection, OnApplicationShutdown, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  logger = new Logger('NfcGateway');

  onApplicationShutdown() {
    this.server.close();
  }

  handleDisconnect(client: Socket) {
    this.logger.warn(`🔴 Client disconnected: ${client.id}`);
  }

  handleConnection(client: Socket) {
    this.logger.log(`🟢 Client connected: ${client.id}`);
  }

  // ------------------------
  // Existing Emitters
  // ------------------------

  emitSuccessfulRead(card_uid: string, event: string) {
    this.server.emit(
      'nfc-post:success',
      `Successfully posted Card UID: ${card_uid} for event ${event}`,
    );
  }

  emitFailureRead(card_uid: string, event: string) {
    this.server.emit(
      'nfc-post:failure',
      `Failed to post Card UID: ${card_uid} for event ${event}`,
    );
  }

  emitSmartCardReaderError(error: string) {
    this.server.emit('nfc:read-error', error);
  }

  // ------------------------
  // Existing frontend matching Emitters
  // ------------------------

  emitCardUid(uid: string) {
    this.logger.log(`Emitting card-uid: ${uid}`);
    this.server.emit('card-uid', uid);
  }

  emitVerifiedUid(uid: string) {
    this.logger.log(`Emitting verified-uid: ${uid}`);
    this.server.emit('verified-uid', uid);
  }

  emitConnect(clientId: string) {
    this.logger.log(`Emitting connect for client: ${clientId}`);
    this.server.emit('connect', clientId);
  }

  emitDisconnect(clientId: string) {
    this.logger.log(`Emitting disconnect for client: ${clientId}`);
    this.server.emit('disconnect', clientId);
  }

  // ------------------------
  // NEW Emitters for reader events
  // ------------------------

  emitReaderConnect(readerName: string) {
    this.logger.log(`Reader connected: ${readerName}`);
    this.server.emit('reader-connect', readerName);
  }

  emitReaderDisconnect(readerName: string) {
    this.logger.log(`Reader disconnected: ${readerName}`);
    this.server.emit('reader-disconnect', readerName);
  }

  emitReadError(error: string) {
    this.logger.log(`Read error: ${error}`);
    this.server.emit('read-error', error);
  }
}
