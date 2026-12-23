import type { PlayRequest } from "@/components/playback";
import type { Voice } from "@/lib/melody-clock";
import { excerptNotes } from "@/lib/notes";
import type { Note, Segment } from "@/lib/types";

export type TrackSide = "a" | "b";

/** True when a key should type, not drive the report. */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target.closest("textarea, [contenteditable='true']")) return true;
  const field = target.closest("input");
  if (!(field instanceof HTMLInputElement)) return false;
  const type = field.type;
  return type !== "button" && type !== "checkbox" && type !== "radio" && type !== "submit" && type !== "reset" && type !== "file" && type !== "range" && type !== "color";
}

export function wrapIndex(index: number, count: number, step: number): number {
  if (count <= 0) return 0;
  return (index + step + count) % count;
}

/**
 * Same notes the piano roll plays: an imported excerpt keeps its pitches,
 * a sample query is moved into the reference key.
 */
export function playRequestFor(
  segment: Segment,
  bpm: number,
  voice: Voice,
  queryNotes?: Note[] | null,
): PlayRequest {
  const excerpt = queryNotes?.length ? excerptNotes(queryNotes) : null;
  const imported = Boolean(excerpt?.notes.length);
  const notesB = imported && excerpt ? excerpt.notes : segment.notesB;
  const hearB = imported ? notesB : notesB.map((note) => ({ ...note, p: note.p - segment.transposition }));
  return {
    voice,
    segmentId: segment.id,
    bpm,
    notesA: segment.notesA,
    notesB,
    hearB,
  };
}
