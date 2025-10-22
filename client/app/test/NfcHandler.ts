import { io, Socket } from "socket.io-client";

type NfcHandlerCallbacks = {
  connect?: (id: string) => void;
  disconnect?: (reason: string) => void;
  cardUid?: (uid: string) => void;
  verifiedUid?: (uid: string) => void;
  readerConnect?: (readerName: string) => void;
  readerDisconnect?: (readerName: string) => void;
  readError?: (error: string) => void;
};

export class NfcHandler {
  private endpoint: string;
  private socket: Socket | null = null;
  private connected = false;
  private callbacks: NfcHandlerCallbacks = {};

  constructor(endpoint: string) {
    if (!endpoint) throw new Error("Socket endpoint is required.");
    this.endpoint = endpoint;
  }

  open(): void {
    if (this.socket) {
      console.warn("Socket already open.");
      return;
    }

    this.socket = io(this.endpoint, {
      transports: ["websocket"],
      upgrade: false,
    });

    this.socket.on("connect", () => {
      this.connected = true;
      const socketId = this.socket?.id;
      if (socketId) this.callbacks.connect?.(socketId);
    });

    this.socket.on("disconnect", (reason: string) => {
      this.connected = false;
      this.callbacks.disconnect?.(reason);
    });

    this.socket.on("card-uid", (uid: string) => {
      this.callbacks.cardUid?.(uid);
    });

    this.socket.on("verified-user-detail", (uid: string) => {
      this.callbacks.verifiedUid?.(uid);
    });

    this.socket.on("reader-connect", (readerName: string) => {
      this.callbacks.readerConnect?.(readerName);
    });

    this.socket.on("reader-disconnect", (readerName: string) => {
      this.callbacks.readerDisconnect?.(readerName);
    });

    this.socket.on("read-error", (error: string) => {
      this.callbacks.readError?.(error);
    });

    this.socket.on("connect_error", (err: Error) => {
      console.error("Socket connection error:", err.message);
    });
  }

  close(): void {
    if (!this.socket) {
      console.warn("No socket to close.");
      return;
    }
    this.socket.disconnect();
    this.socket = null;
    this.connected = false;
  }

  onConnect(cb: (id: string) => void): void {
    this.callbacks.connect = cb;
  }

  onDisconnect(cb: (reason: string) => void): void {
    this.callbacks.disconnect = cb;
  }

  onCardUid(cb: (uid: string) => void): void {
    this.callbacks.cardUid = cb;
  }

  onVerifiedUid(cb: (uid: string) => void): void {
    this.callbacks.verifiedUid = cb;
  }

  onReaderConnect(cb: (readerName: string) => void): void {
    this.callbacks.readerConnect = cb;
  }

  onReaderDisconnect(cb: (readerName: string) => void): void {
    this.callbacks.readerDisconnect = cb;
  }

  onReadError(cb: (error: string) => void): void {
    this.callbacks.readError = cb;
  }

  isConnected(): boolean {
    return this.connected;
  }
}
