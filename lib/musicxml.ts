import type { Note } from "./types";
import { FileReadError } from "./read-error";

/**
 * A practical MusicXML excerpt reader (score-partwise, and score-timewise by part).
 * Spec: https://www.w3.org/2021/06/musicxml40/
 * Duration is already in divisions, so dots and tuplets are not added again.
 * Grace notes are skipped. Ties stay as written.
 */

const MAX_NOTES = 512;
const STEPS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function childrenNamed(parent: Element, name: string): Element[] {
  const found: Element[] = [];
  for (const child of parent.children) {
    if (child.localName === name) found.push(child);
  }
  return found;
}

function firstNamed(parent: Element, name: string): Element | null {
  for (const child of parent.children) {
    if (child.localName === name) return child;
  }
  return null;
}

function textOf(parent: Element, name: string): string | null {
  const text = firstNamed(parent, name)?.textContent?.trim();
  return text ? text : null;
}

function beatsOf(el: Element, divisions: number): number {
  const raw = Number(textOf(el, "duration") ?? "0");
  if (!Number.isFinite(raw) || raw <= 0 || divisions <= 0) return 0;
  return raw / divisions;
}

function readMeasures(measures: Element[]): Note[] {
  const notes: Note[] = [];
  let cursor = 0;
  let divisions = 1;
  let lastStart = 0;

  for (const measure of measures) {
    for (const child of measure.children) {
      const name = child.localName;
      if (name === "attributes") {
        const next = Number(textOf(child, "divisions") ?? "");
        if (Number.isFinite(next) && next > 0) divisions = next;
        continue;
      }
      if (name === "backup") {
        cursor = Math.max(0, cursor - beatsOf(child, divisions));
        continue;
      }
      if (name === "forward") {
        cursor += beatsOf(child, divisions);
        continue;
      }
      if (name !== "note" || firstNamed(child, "grace")) continue;

      const chord = Boolean(firstNamed(child, "chord"));
      const beats = beatsOf(child, divisions);
      if (firstNamed(child, "rest")) {
        if (!chord) cursor += beats;
        continue;
      }

      const pitch = firstNamed(child, "pitch");
      const step = pitch ? STEPS[textOf(pitch, "step") ?? ""] : undefined;
      const octave = Number(pitch ? (textOf(pitch, "octave") ?? "NaN") : "NaN");
      const alter = Number(pitch ? (textOf(pitch, "alter") ?? "0") : "0");
      if (step === undefined || !Number.isFinite(octave) || beats <= 0) {
        if (!chord) cursor += beats;
        continue;
      }
      const midi = Math.round((octave + 1) * 12 + step + (Number.isFinite(alter) ? alter : 0));
      const start = chord ? lastStart : cursor;
      if (!chord) {
        lastStart = cursor;
        cursor += beats;
      }
      if (midi < 0 || midi > 127) continue;
      notes.push({ t: round3(start), d: round3(beats), p: midi });
    }
  }
  return notes;
}

function partsOf(root: Element): Element[] {
  const direct = childrenNamed(root, "part");
  if (direct.length) return direct;
  const nested: Element[] = [];
  for (const child of root.children) nested.push(...childrenNamed(child, "part"));
  return nested;
}

export function parseMusicXml(xml: string): { notes: Note[]; noteCount: number } {
  if (typeof DOMParser === "undefined") {
    throw new FileReadError("broken", "This browser cannot read MusicXML.");
  }
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.getElementsByTagName("parsererror").length || !doc.documentElement) {
    throw new FileReadError("broken", "This file does not read as MusicXML.");
  }
  const root = doc.documentElement;
  let raw: Note[] = [];
  if (root.localName === "score-partwise") {
    for (const part of partsOf(root)) raw.push(...readMeasures(childrenNamed(part, "measure")));
  } else if (root.localName === "score-timewise") {
    const grouped = new Map<string, Element[]>();
    for (const measure of childrenNamed(root, "measure")) {
      for (const part of childrenNamed(measure, "part")) {
        const id = part.getAttribute("id") ?? "part";
        const list = grouped.get(id) ?? [];
        list.push(part);
        grouped.set(id, list);
      }
    }
    for (const fragments of grouped.values()) raw.push(...readMeasures(fragments));
  } else {
    throw new FileReadError("broken", "This file does not read as MusicXML.");
  }

  raw = raw.filter((note) => note.d > 0 && note.p >= 0 && note.p <= 127);
  raw.sort((a, b) => a.t - b.t || a.p - b.p);
  if (!raw.length) throw new FileReadError("empty", "That file has no notes.");
  return { notes: raw.slice(0, MAX_NOTES), noteCount: raw.length };
}
