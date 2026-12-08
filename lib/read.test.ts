import assert from "node:assert/strict";
import test from "node:test";
import { assertAudioFile, assertScoreFile, fileTitle, formatBytes, sniff } from "./files";
import { parseIntake } from "./intake";
import { parseMidi } from "./midi";
import { parseMusicXml } from "./musicxml";
import { excerptNotes } from "./notes";
import { clipToDuration } from "./waveform";
import { FileReadError } from "./read-error";

test("sniff and titles", () => {
  assert.equal(sniff({ name: "take.WAV", type: "" }), "audio");
  assert.equal(sniff({ name: "hook.mid", type: "" }), "midi");
  assert.equal(sniff({ name: "hook.musicxml", type: "" }), "musicxml");
  assert.equal(sniff({ name: "hook.mxl", type: "" }), "mxl");
  assert.equal(sniff({ name: "notes.txt", type: "text/plain" }), "unknown");
  assert.equal(fileTitle("demo/Glasshouse take.wav"), "Glasshouse take");
  assert.equal(formatBytes(31_457_280), "30.0 MB");
  assert.equal(formatBytes(900), "900 B");
});

test("audio limits fail before a decode", () => {
  assert.throws(
    () => assertAudioFile({ name: "big.wav", type: "audio/wav", size: 49 * 1024 * 1024 }),
    (error: unknown) => error instanceof FileReadError && error.fault === "too-large",
  );
  assert.throws(
    () => assertAudioFile({ name: "notes.txt", type: "text/plain", size: 20 }),
    (error: unknown) => error instanceof FileReadError && error.fault === "unsupported",
  );
  assert.throws(
    () => assertScoreFile({ name: "packed.mxl", type: "", size: 100 }),
    (error: unknown) => error instanceof FileReadError && error.fault === "unsupported",
  );
});

test("midi note on and off, including running status", () => {
  const track = [
    0x00, 0x90, 60, 80,
    0x60, 62, 80,
    0x60, 60, 0,
    0x00, 62, 0,
    0x00, 0xff, 0x2f, 0x00,
  ];
  const parsed = parseMidi(file(track));
  assert.equal(parsed.noteCount, 2);
  assert.deepEqual(parsed.notes[0], { t: 0, d: 0.4, p: 60 });
  assert.deepEqual(parsed.notes[1], { t: 0.2, d: 0.2, p: 62 });
});

test("midi rejects a file that is not a header", () => {
  assert.throws(
    () => parseMidi(Uint8Array.from([1, 2, 3, 4])),
    (error: unknown) => error instanceof FileReadError && error.fault === "broken",
  );
});

test("excerpt keeps the first 16 beats", () => {
  const notes = [
    { t: 10, d: 1, p: 60 },
    { t: 30, d: 1, p: 62 },
  ];
  const excerpt = excerptNotes(notes, 16, 96);
  assert.equal(excerpt.trimmed, true);
  assert.deepEqual(excerpt.notes, [{ t: 0, d: 1, p: 60 }]);
});

test("a short file misses the sample passages", () => {
  assert.equal(clipToDuration([14, 22.8], 3.2), null);
  assert.deepEqual(clipToDuration([14, 22.8], 60), [14, 22.8]);
});

test("intake ignores a bad payload", () => {
  assert.equal(parseIntake(""), null);
  assert.equal(parseIntake("{"), null);
  assert.equal(parseIntake(JSON.stringify({ v: 2, caseId: "x" })), null);
});

test("musicxml chord and the next note", () => {
  if (typeof DOMParser === "undefined") return;
  const xml = `<?xml version="1.0"?>
    <score-partwise version="4.0">
      <part id="P1">
        <measure number="1">
          <attributes><divisions>1</divisions></attributes>
          <note><pitch><step>C</step><octave>4</octave></pitch><duration>1</duration></note>
          <note><chord/><pitch><step>E</step><alter>1</alter><octave>4</octave></pitch><duration>1</duration></note>
          <note><pitch><step>G</step><octave>4</octave></pitch><duration>1</duration></note>
        </measure>
      </part>
    </score-partwise>`;
  const parsed = parseMusicXml(xml);
  assert.equal(parsed.noteCount, 3);
  assert.deepEqual(parsed.notes[0], { t: 0, d: 1, p: 60 });
  assert.deepEqual(parsed.notes[1], { t: 0, d: 1, p: 65 });
  assert.deepEqual(parsed.notes[2], { t: 1, d: 1, p: 67 });
});

function file(events: number[]): Uint8Array {
  const track = chunk("MTrk", events);
  const header = chunk("MThd", [0, 0, 0, 1, 1, 224]);
  const out = new Uint8Array(header.length + track.length);
  out.set(header, 0);
  out.set(track, header.length);
  return out;
}

function chunk(id: string, data: number[]): Uint8Array {
  const out = new Uint8Array(8 + data.length);
  out.set(Array.from(id).map((char) => char.charCodeAt(0)), 0);
  out[4] = (data.length >>> 24) & 255;
  out[5] = (data.length >>> 16) & 255;
  out[6] = (data.length >>> 8) & 255;
  out[7] = data.length & 255;
  out.set(data, 8);
  return out;
}
