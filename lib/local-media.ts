import type { Note } from "./types";

/** Peaks and facts from a file decoded in the browser. The samples themselves are not kept. */
export type LocalAudio = {
  name: string;
  size: number;
  durationSec: number;
  /** Sample rate of the decoded buffer, which may be the device rate. */
  sampleRate: number;
  channels: number;
  peaks: number[];
};

/** A melody read from MIDI or MusicXML. Times are quarter-note beats. */
export type LocalScore = {
  name: string;
  format: "midi" | "musicxml";
  notes: Note[];
  /** Notes found in the file. `notes` may be shorter when the file was capped. */
  noteCount: number;
};

/** One comparison's local files, kept in this tab only. */
export type Intake = {
  /** Case id the report route uses. Empty until a reference work is picked. */
  caseId: string;
  audio: LocalAudio | null;
  score: LocalScore | null;
};
