"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import URL from "@/enums/url.enum";
import type { Log } from "@/lib/types";

type NfcSocket = Socket | null;

export function useNfcGateway() {
  const socketRef = useRef<NfcSocket>(null);
  const [connected, setConnected] = useState(false);
  const [logs, setLogs] = useState<Log[]>([]);

  const pushLog = useCallback((type: Log["type"], message: string) => {
    const log: Log = {
      id: String(Date.now()) + Math.random().toString(36).slice(2, 7),
      type,
      message,
      timestamp: new Date().toISOString(),
    };
    setLogs((s) => [log, ...s]);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const wsUrl = URL.SERVER_WS || undefined;
    const socket = io(wsUrl as string, {
      transports: ["websocket"],
      upgrade: false,
    });
    socketRef.current = socket;

    // Connection events
    socket.on("connect", () => {
      setConnected(true);
      pushLog("info", `Connected to NFC gateway (${socket.id})`);
    });

    socket.on("disconnect", (reason: any) => {
      setConnected(false);
      pushLog("warning", `Disconnected from NFC gateway: ${String(reason)}`);
    });

    // NFC events
    socket.on("card-uid", (uid: string) => {
      pushLog("info", `Card UID received: ${uid}`);
    });

    socket.on("verified-uid", (uid: string) => {
      pushLog("info", `Verified UID received: ${uid}`);
    });

    // Reader events
    socket.on("reader-connect", (readerName: string) => {
      pushLog("info", `Reader connected: ${readerName}`);
    });

    socket.on("reader-disconnect", (readerName: string) => {
      pushLog("warning", `Reader disconnected: ${readerName}`);
    });

    socket.on("read-error", (error: string) => {
      pushLog("error", `Read error: ${error}`);
    });

    // Existing NFC gateway events
    socket.on("nfc:read", (data: any) => {
      try {
        pushLog(
          "info",
          `NFC Read: ${data.card_uid || data.uid || JSON.stringify(data)}`
        );
      } catch {
        pushLog("error", `nfc:read handler error`);
      }
    });

    socket.on("nfc:tap-detected", (readerName: string) => {
      pushLog("info", `Tap detected on ${String(readerName)}`);
    });

    socket.on("smart-card-reader:status", (msg: string) => {
      pushLog("info", `Reader status: ${String(msg)}`);
    });

    socket.on("nfc-post:success", (msg: string) => {
      pushLog("info", String(msg));
    });

    socket.on("nfc-post:failure", (msg: string) => {
      pushLog("error", String(msg));
    });

    socket.on("nfc:read-error", (err: string) => {
      pushLog("error", `Read error: ${String(err)}`);
    });

    return () => {
      try {
        socket.disconnect();
      } catch {
        // ignore
      }
      socketRef.current = null;
      setConnected(false);
    };
  }, [pushLog]);

  const clearLogs = useCallback(() => setLogs([]), []);

  return { connected, logs, clearLogs, socket: socketRef.current } as const;
}
