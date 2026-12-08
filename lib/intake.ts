import type { Note } from "./types";
import type { Intake, LocalAudio, LocalScore } from "./local-media";

const KEY = "echo.intake.v1";

const listeners = new Set<() => void>();
let memory = "";

function emit(): void {
  for (const listener of listeners) listener();
}

export function subscribeIntake(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Raw JSON for useSyncExternalStore. Empty string when this tab has no file. */
export function readIntakeRaw(): string {
  try {
    const stored = sessionStorage.getItem(KEY);
    if (stored) {
      memory = stored;
      return stored;
    }
  } catch {
    /* Private mode can throw. The in-memory copy still covers this tab. */
  }
  return memory;
}

export function writeIntake(intake: Intake | null): void {
  const raw =
    intake && (intake.audio || intake.score)
      ? JSON.stringify({ v: 1, caseId: intake.caseId, audio: intake.audio, score: intake.score })
      : "";
  memory = raw;
  try {
    if (raw) sessionStorage.setItem(KEY, raw);
    else sessionStorage.removeItem(KEY);
  } catch {
    /* Quota or private mode: this tab still has `memory`. A reload will not. */
  }
  emit();
}

export function parseIntake(raw: string): Intake | null {
  if (!raw) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    const row = data as Record<string, unknown>;
    if (row.v !== 1 || typeof row.caseId !== "string") return null;
    const audio = parseAudio(row.audio);
    const score = parseScore(row.score);
    if (!audio && !score) return null;
    return { caseId: row.caseId, audio, score };
  } catch {
    return null;
  }
}

export function readIntake(): Intake | null {
  return parseIntake(readIntakeRaw());
}

/** Point the stored files at another case. Used when the reference work changes. */
export function reassignIntake(caseId: string): void {
  const current = readIntake();
  if (!current || !caseId || current.caseId === caseId) return;
  writeIntake({ ...current, caseId });
}

export function clearIntakePart(caseId: string, part: "audio" | "score"): void {
  const current = readIntake();
  if (!current || current.caseId !== caseId) return;
  const next = { ...current, [part]: null };
  writeIntake(next.audio || next.score ? next : null);
}

function parseAudio(value: unknown): LocalAudio | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  if (typeof row.name !== "string" || !row.name) return null;
  if (typeof row.size !== "number" || !Number.isFinite(row.size)) return null;
  if (typeof row.durationSec !== "number" || !Number.isFinite(row.durationSec) || row.durationSec <= 0) return null;
  if (typeof row.sampleRate !== "number" || typeof row.channels !== "number") return null;
  if (!Array.isArray(row.peaks) || row.peaks.length < 8 || row.peaks.length > 4000) return null;
  const peaks: number[] = [];
  for (const peak of row.peaks) {
    if (typeof peak !== "number" || !Number.isFinite(peak)) return null;
    peaks.push(Math.max(0, Math.min(1, peak)));
  }
  return {
    name: row.name.slice(0, 240),
    size: row.size,
    durationSec: row.durationSec,
    sampleRate: row.sampleRate,
    channels: row.channels,
    peaks,
  };
}

function parseScore(value: unknown): LocalScore | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  if (typeof row.name !== "string" || !row.name) return null;
  if (row.format !== "midi" && row.format !== "musicxml") return null;
  if (typeof row.noteCount !== "number" || !Number.isFinite(row.noteCount)) return null;
  if (!Array.isArray(row.notes) || row.notes.length < 1 || row.notes.length > 600) return null;
  const notes: Note[] = [];
  for (const item of row.notes) {
    if (!item || typeof item !== "object") return null;
    const note = item as Record<string, unknown>;
    if (typeof note.t !== "number" || typeof note.d !== "number" || typeof note.p !== "number") return null;
    if (!Number.isFinite(note.t) || !Number.isFinite(note.d) || !Number.isFinite(note.p)) return null;
    if (note.d <= 0 || note.p < 0 || note.p > 127) return null;
    notes.push({ t: note.t, d: note.d, p: note.p });
  }
  return { name: row.name.slice(0, 240), format: row.format, notes, noteCount: row.noteCount };
}
