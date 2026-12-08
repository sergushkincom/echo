import type { Note } from "./types";
import { FileReadError } from "./read-error";

/**
 * Standard MIDI File, format 0 and 1, into quarter-note beats.
 * Spec: https://www.midi.org/specifications-old/item/the-midi-1-0-specification
 * Tempo changes the clock, not the beat grid the piano roll uses, so it is ignored.
 * Channel 10 (index 9) is drums and is kept only when the file has no other notes.
 */

const MAX_NOTES = 512;

type RawNote = { tick: number; dur: number; pitch: number; channel: number };

class Reader {
  bytes: Uint8Array;
  offset: number;

  constructor(bytes: Uint8Array) {
    this.bytes = bytes;
    this.offset = 0;
  }

  remaining(): number {
    return this.bytes.length - this.offset;
  }

  u8(): number {
    if (this.offset >= this.bytes.length) {
      throw new FileReadError("broken", "This file ended before the MIDI data did.");
    }
    return this.bytes[this.offset++];
  }

  u16(): number {
    return (this.u8() << 8) | this.u8();
  }

  u32(): number {
    return ((this.u8() << 24) | (this.u8() << 16) | (this.u8() << 8) | this.u8()) >>> 0;
  }

  ascii(length: number): string {
    let text = "";
    for (let i = 0; i < length; i++) text += String.fromCharCode(this.u8());
    return text;
  }

  vlq(): number {
    let value = 0;
    for (let i = 0; i < 4; i++) {
      const byte = this.u8();
      value = (value << 7) | (byte & 0x7f);
      if ((byte & 0x80) === 0) return value;
    }
    throw new FileReadError("broken", "A MIDI time value is invalid.");
  }

  skip(length: number): void {
    if (length < 0 || this.offset + length > this.bytes.length) {
      throw new FileReadError("broken", "This file ended before the MIDI data did.");
    }
    this.offset += length;
  }
}

function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function parseTrack(bytes: Uint8Array, into: RawNote[]): void {
  const reader = new Reader(bytes);
  let tick = 0;
  let status = 0;
  const open = new Map<string, { tick: number; pitch: number }>();

  const close = (channel: number, pitch: number, at: number) => {
    const key = `${channel}:${pitch}`;
    const start = open.get(key);
    if (!start) return;
    open.delete(key);
    const dur = at - start.tick;
    if (dur > 0 && pitch >= 0 && pitch <= 127) {
      into.push({ tick: start.tick, dur, pitch, channel });
    }
  };

  while (reader.remaining() > 0) {
    tick += reader.vlq();
    if (reader.remaining() <= 0) break;
    const peek = reader.bytes[reader.offset];
    if (peek === 0xff) {
      reader.u8();
      const type = reader.u8();
      const length = reader.vlq();
      reader.skip(length);
      if (type === 0x2f) break;
      continue;
    }
    if (peek === 0xf0 || peek === 0xf7) {
      reader.u8();
      const length = reader.vlq();
      reader.skip(length);
      continue;
    }
    if (peek >= 0x80) status = reader.u8();
    if (status < 0x80) throw new FileReadError("broken", "This file does not read as a Standard MIDI file.");

    const kind = status & 0xf0;
    const channel = status & 0x0f;
    if (kind === 0x80 || kind === 0x90) {
      const pitch = reader.u8();
      const velocity = reader.u8();
      if (kind === 0x80 || velocity === 0) close(channel, pitch, tick);
      else {
        close(channel, pitch, tick);
        open.set(`${channel}:${pitch}`, { tick, pitch });
      }
    } else if (kind === 0xc0 || kind === 0xd0) {
      reader.u8();
    } else if (kind === 0xa0 || kind === 0xb0 || kind === 0xe0) {
      reader.u8();
      reader.u8();
    } else {
      throw new FileReadError("broken", "This file does not read as a Standard MIDI file.");
    }
  }

  for (const [key, start] of open) {
    const channel = Number(key.slice(0, key.indexOf(":")));
    const dur = tick - start.tick;
    if (dur > 0 && start.pitch >= 0 && start.pitch <= 127) {
      into.push({ tick: start.tick, dur, pitch: start.pitch, channel });
    }
  }
}

export function parseMidi(bytes: Uint8Array): { notes: Note[]; noteCount: number } {
  const reader = new Reader(bytes);
  if (reader.ascii(4) !== "MThd") {
    throw new FileReadError("broken", "This file does not read as a Standard MIDI file.");
  }
  const headerLength = reader.u32();
  if (headerLength < 6) throw new FileReadError("broken", "This file does not read as a Standard MIDI file.");
  const headerStart = reader.offset;
  const format = reader.u16();
  const trackCount = reader.u16();
  const division = reader.u16();
  reader.offset = headerStart + headerLength;
  if (format !== 0 && format !== 1) {
    throw new FileReadError("unsupported", "Echo reads MIDI format 0 and 1.");
  }
  if (trackCount < 1) throw new FileReadError("broken", "This file does not read as a Standard MIDI file.");
  if (division === 0 || (division & 0x8000) !== 0) {
    throw new FileReadError("unsupported", "Echo reads MIDI files that count ticks per quarter note.");
  }

  const raw: RawNote[] = [];
  let tracks = 0;
  while (reader.remaining() >= 8) {
    const id = reader.ascii(4);
    const length = reader.u32();
    if (reader.remaining() < length) {
      throw new FileReadError("broken", "This file ended before the MIDI data did.");
    }
    const chunk = reader.bytes.subarray(reader.offset, reader.offset + length);
    reader.skip(length);
    if (id === "MTrk") {
      tracks += 1;
      parseTrack(chunk, raw);
    }
  }
  if (!tracks) throw new FileReadError("broken", "This file does not read as a Standard MIDI file.");

  const pitched = raw.filter((note) => note.channel !== 9);
  const chosen = pitched.length ? pitched : raw;
  chosen.sort((a, b) => a.tick - b.tick || a.pitch - b.pitch);
  const notes: Note[] = [];
  for (const note of chosen) {
    const d = note.dur / division;
    if (d <= 0) continue;
    notes.push({ t: round3(note.tick / division), d: round3(d), p: note.pitch });
  }
  if (!notes.length) throw new FileReadError("empty", "That file has no notes.");
  return { notes: notes.slice(0, MAX_NOTES), noteCount: notes.length };
}
