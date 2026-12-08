import type { Note } from "./types";

function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/**
 * Move the first note to beat 0 and keep a window the piano roll can show.
 * A full file would crush every note into a hairline.
 */
export function excerptNotes(notes: Note[], windowBeats = 16, limit = 96): { notes: Note[]; trimmed: boolean } {
  if (!notes.length) return { notes: [], trimmed: false };
  const ordered = [...notes].sort((a, b) => a.t - b.t || a.p - b.p);
  let origin = ordered[0].t;
  for (const note of ordered) {
    if (note.t < origin) origin = note.t;
  }
  const shown: Note[] = [];
  let trimmed = false;
  for (const note of ordered) {
    const t = Math.max(0, note.t - origin);
    if (t >= windowBeats || shown.length >= limit) {
      trimmed = true;
      continue;
    }
    shown.push({ t: round3(t), d: round3(Math.max(note.d, 0.05)), p: note.p });
  }
  if (shown.length < ordered.length) trimmed = true;
  return { notes: shown, trimmed };
}
