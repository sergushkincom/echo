import type { PlayRequest } from "@/components/playback";
import type { Voice } from "@/lib/melody-clock";
import type { Segment } from "@/lib/types";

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

/** Same notes the piano roll plays: the query is moved into the reference key. */
export function playRequestFor(
  segment: Segment,
  bpm: number,
  voice: Voice,
): PlayRequest {
  return {
    voice,
    segmentId: segment.id,
    bpm,
    notesA: segment.notesA,
    notesB: segment.notesB,
    hearB: segment.notesB.map((note) => ({ ...note, p: note.p - segment.transposition })),
  };
}
