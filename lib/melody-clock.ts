import type { Note } from "./types";

/**
 * The playhead is a clock, not a tween. It reads AudioContext.currentTime,
 * so the line and the note that is lit name the same moment the ear hears.
 * Progress stays linear: easing it would leave the eye where the sound has already gone.
 */

/** The synth is quiet after 92% of the written duration. The highlight uses that same edge. */
export const NOTE_HEARD = 0.92;

/** A short lead so the first attack is not clipped by the audio thread. */
export const PREROLL_SEC = 0.05;

export type Voice = "a" | "b" | "both";

export function secondsPerBeat(bpm: number): number {
  return 60 / bpm;
}

export function voiceIncludes(voice: Voice, part: "a" | "b"): boolean {
  return voice === "both" || voice === part;
}

/** Written end of the excerpt, in beats. */
export function excerptLengthBeats(notes: readonly Note[]): number {
  let end = 0;
  for (const note of notes) {
    const edge = note.t + note.d;
    if (edge > end) end = edge;
  }
  return end;
}

/** Beats since the scheduled origin. Negative during the preroll. */
export function beatNow(currentTime: number, origin: number, bpm: number): number {
  return (currentTime - origin) / secondsPerBeat(bpm);
}

/** 0 at the downbeat, 1 at the written end. Time before the downbeat stays at 0. */
export function playheadProgress(beat: number, lengthBeats: number): number {
  if (!(lengthBeats > 0) || !(beat > 0)) return 0;
  if (beat >= lengthBeats) return 1;
  return beat / lengthBeats;
}

export function noteIsSounding(note: Note, beat: number): boolean {
  return beat >= note.t && beat < note.t + note.d * NOTE_HEARD;
}

/** The same fraction of the excerpt, placed on one track's passage. */
export function passagePosition(start: number, end: number, progress: number): number {
  return start + (end - start) * progress;
}
