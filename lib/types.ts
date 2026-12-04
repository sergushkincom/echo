/**
 * Domain model for a similarity case.
 * A case compares a reference work (usually from the catalogue) with a query track (usually an upload).
 * The engine finds matched segments; each segment carries scores per musical dimension,
 * a named state with a reason, prior art and evidence. A human makes the decision.
 */

export type Dimension = "melody" | "harmony" | "rhythm" | "lyrics" | "sound";

/** Three named states instead of a raw percentage: each one says what to do next. */
export type MatchState = "strong" | "review" | "low";

export type CaseStatus = "open" | "escalated" | "common" | "dismissed";

export type Track = {
  id: string;
  title: string;
  artist: string;
  year: number;
  durationSec: number;
  key: string;
  bpm: number;
  source: "Catalogue" | "Upload";
  /** Seed for the deterministic mock waveform. */
  seed: number;
  /** Optional provenance signal, e.g. a possible AI-generated origin. Signals never decide a case. */
  signal?: string;
};

/** A note in a melody excerpt: start and duration in beats, pitch as MIDI number. */
export type Note = { t: number; d: number; p: number };

export type Evidence = {
  kind: "transcription" | "alignment" | "lyrics" | "audio" | "metadata";
  text: string;
};

export type Segment = {
  id: string;
  label: string;
  /** Range in the reference track, seconds. */
  a: [number, number];
  /** Range in the query track, seconds. */
  b: [number, number];
  state: MatchState;
  reason: string;
  scores: Record<Dimension, number>;
  /** Semitones the query is shifted against the reference. */
  transposition: number;
  /** Query tempo divided by reference tempo. */
  tempoRatio: number;
  notesA: Note[];
  notesB: Note[];
  priorArt: {
    count: number;
    note: string;
    examples: string[];
  };
  evidence: Evidence[];
};

export type Case = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  requester: string;
  status: CaseStatus;
  reference: Track;
  query: Track;
  verdict: { state: MatchState; headline: string; reason: string };
  segments: Segment[];
};
