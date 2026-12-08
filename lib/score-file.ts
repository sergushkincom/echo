import { assertScoreFile, sniff } from "./files";
import type { LocalScore } from "./local-media";
import { parseMidi } from "./midi";
import { parseMusicXml } from "./musicxml";

/** Read a MIDI or MusicXML file into notes. The file stays in the browser. */
export async function readScoreFile(file: File): Promise<LocalScore> {
  assertScoreFile(file);
  const kind = sniff(file);
  const parsed = kind === "midi" ? parseMidi(new Uint8Array(await file.arrayBuffer())) : parseMusicXml(await file.text());
  return {
    name: file.name,
    format: kind === "midi" ? "midi" : "musicxml",
    notes: parsed.notes,
    noteCount: parsed.noteCount,
  };
}
