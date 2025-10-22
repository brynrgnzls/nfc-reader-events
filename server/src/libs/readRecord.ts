import e from 'express';
import parseNdefRecords from './parseNdefRecords';
import readNdefData from './readNdefData';
import { Protocol, Reader } from 'pcsclite';

export interface NdefRecord {
  tnf: number;
  type: string;
  payload: unknown;
}

export default async function handleCardRead(
  reader: Reader,
  protocol: Protocol,
): Promise<NdefRecord[] | null> {
  const ndefData = await readNdefData(reader, protocol);

  if (!ndefData || ndefData.length === 0) return null;

  const parsedRecords = parseNdefRecords(ndefData);

  const results: NdefRecord[] = [];

  for (const record of parsedRecords) {
    let payload: unknown = record.payload;

    if (record.tnf === 0x02 && record.type === 'application/json') {
      try {
        payload = JSON.parse(record.payload);
      } catch {
        console.warn(`⚠️ Invalid JSON, returning raw payload instead.`);
      }
    }

    results.push({
      type: record.type,
      tnf: record.tnf,
      payload,
    });
  }

  return results;
}
