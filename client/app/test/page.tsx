"use client";

import { useEffect, useState } from "react";
import { NfcHandler } from "./NfcHandler";

const SOCKET_URL = "http://127.0.0.1:8000"; // Your Socket.IO server

export default function NfcPage() {
  const [connected, setConnected] = useState(false);
  const [cardUid, setCardUid] = useState<string | null>(null);
  const [verifiedUid, setVerifiedUid] = useState<string | null>(null);
  const [readerStatus, setReaderStatus] = useState<string[]>([]);
  const [readErrors, setReadErrors] = useState<string[]>([]);

  useEffect(() => {
    const socket = new NfcHandler(SOCKET_URL);

    // Connection events
    socket.onConnect((id) => {
      console.log("Connected with socket ID:", id);
      setConnected(true);
    });

    socket.onDisconnect(() => {
      console.log("Disconnected from server");
      setConnected(false);
    });

    // Card UID events
    socket.onCardUid((uid) => {
      console.log("Card UID received:", uid);
      setCardUid(uid);
    });

    socket.onVerifiedUid((uid) => {
      console.log("Verified UID received:", uid);
      setVerifiedUid(uid);
    });

    // Reader events
    socket.onReaderConnect((readerName) => {
      console.log("Reader connected:", readerName);
      setReaderStatus((prev) => [...prev, `${readerName} connected`]);
    });

    socket.onReaderDisconnect((readerName) => {
      console.log("Reader disconnected:", readerName);
      setReaderStatus((prev) => [...prev, `${readerName} disconnected`]);
    });

    socket.onReadError((error) => {
      console.error("Read error:", error);
      setReadErrors((prev) => [...prev, error]);
    });

    // Open socket connection
    socket.open();

    // Clean up on unmount
    return () => {
      socket.close();
    };
  }, []);

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6">
      <h1 className="text-3xl font-bold mb-6">NFC Listener Standalone Page</h1>

      <div className="p-6 border rounded shadow-md w-full max-w-md bg-white mb-4">
        <p className="mb-2">
          <strong>Status:</strong> {connected ? "🟢 Connected" : "🔴 Disconnected"}
        </p>
        <p className="mb-2">
          <strong>Last Card UID:</strong> {cardUid ?? "None"}
        </p>
        <p className="mb-2">
          <strong>Last Verified UID:</strong> {verifiedUid ?? "None"}
        </p>
      </div>

      <div className="p-6 border rounded shadow-md w-full max-w-md bg-white mb-4">
        <h2 className="text-xl font-semibold mb-2">Reader Status</h2>
        {readerStatus.length === 0 ? (
          <p>No reader events yet</p>
        ) : (
          <ul className="list-disc list-inside">
            {readerStatus.map((status, idx) => (
              <li key={idx}>{status}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="p-6 border rounded shadow-md w-full max-w-md bg-white">
        <h2 className="text-xl font-semibold mb-2">Read Errors</h2>
        {readErrors.length === 0 ? (
          <p>No read errors</p>
        ) : (
          <ul className="list-disc list-inside text-red-600">
            {readErrors.map((error, idx) => (
              <li key={idx}>{error}</li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
