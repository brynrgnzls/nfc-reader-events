import EventEmitter from 'events';

export interface SmartCardData {
  uuid: string;
  last_name: string;
  first_name: string;
  middle_name?: string;
  birthday: string;
  uid: string;
}

type NdefRecordInput = {
  type: 'application/json' | 'U' | 'T' | 'mime'; // now supports plain Text or generic MIME
  tnf: number;
  payload: string | Record<string, unknown>;
};

export interface CardRead {
  uid: string;
  ndef: NdefRecordInput[];
}

export type SmartCardReaderStatus =
  | 'connected'
  | 'disconnected'
  | 'error'
  | 'not-detected';

export type CardReadError = 'TAP_TOO_FAST' | 'UKNOWN_ERROR';

export type CardReader = EventEmitter & {
  on(event: 'card-inserted' | 'card-removed', listener: () => void): void;
  on(event: 'card-read', listener: (data: any) => void): void;
  on(event: 'card-write', listener: (data: any) => void): void;
  on(event: 'card-format', listener: (data: any) => void): void;

  on(event: 'error', listener: (_error: Error) => void): void;
  on(event: 'reader-error', listener: (_error: Error) => void): void;
  on(event: 'pcsc-error', listener: (_error: Error) => void): void;
  on(event: 'read-error', listener: (_error: CardReadError) => void): void;
  on(event: 'status', listener: (status: SmartCardReaderStatus) => void): void;
};
