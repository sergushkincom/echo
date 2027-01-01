export function formatTime(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Zero-padded clock so timecodes line up in a column. */
export function formatClock(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function formatRange([start, end]: [number, number]): string {
  return `${formatTime(start)}–${formatTime(end)}`;
}

export function formatSpan([start, end]: [number, number]): string {
  return `${formatClock(start)}–${formatClock(end)}`;
}

/** UTC, so the prebuilt page and the browser show the same day in every time zone. */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}

export function formatSemitones(semis: number): string {
  if (semis === 0) return "same key";
  const sign = semis > 0 ? "+" : "−";
  return `${sign}${Math.abs(semis)} semitone${Math.abs(semis) === 1 ? "" : "s"}`;
}

export function formatTempo(ratio: number): string {
  return ratio === 1 ? "same tempo" : `×${ratio.toFixed(2)} tempo`;
}

const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];

export function noteName(midi: number): string {
  return `${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
}
