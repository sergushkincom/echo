import type { CaseStatus, Dimension, MatchState } from "./types";

export const STATE_LABEL: Record<MatchState, string> = {
  strong: "Strong match",
  review: "Needs expert review",
  low: "Low concern",
};

export const STATE_HINT: Record<MatchState, string> = {
  strong: "The material is the same after key and tempo are removed, and it is not common.",
  review: "Related material. A musicologist should listen before anyone decides.",
  low: "Similar, but common material or too short to matter on its own.",
};

export const STATUS_LABEL: Record<CaseStatus, string> = {
  open: "Open",
  escalated: "With musicologist",
  common: "Common material",
  dismissed: "Dismissed",
};

export const DIMENSIONS: { id: Dimension; label: string; hint: string }[] = [
  { id: "melody", label: "Melody", hint: "Pitch and interval sequence after removing key and tempo" },
  { id: "rhythm", label: "Rhythm", hint: "Note onsets and lengths inside the bar" },
  { id: "harmony", label: "Harmony", hint: "Chord sequence under the segment" },
  { id: "lyrics", label: "Lyrics", hint: "Shared words and lines" },
  { id: "sound", label: "Sound", hint: "Timbre and production; points to samples or close imitation" },
];
