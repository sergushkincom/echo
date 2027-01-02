import type { Evidence, MatchState, Note, Segment } from "./types";

/*
 * First engine: does a melody contain a line, in any key and at any speed?
 * It reads notes only. Harmony, lyrics, sound and prior art are not measured here.
 */

/** Below this many notes, a match is too easy to find by chance. */
const MIN_NOTES = 7;
const MATCH = 2;
const SWAP = -1;
const GAP = -1;
/** Two note lengths count as the same rhythm within this factor. */
const RHYTHM_SLACK = 1.2;

// Set against random tunes of 30 to 600 notes: none reached strong, and few long ones reached review.
export const STRONG = { melody: 0.8, rhythm: 0.7 } as const;
export const REVIEW = { melody: 0.75, rhythm: 0.6 } as const;

/** A reference passage compared with an imported melody. The segment has the usual shape. */
export type MelodyMatch = {
  /** State, reason, scores, notes and evidence are computed. `b` and `priorArt` are still the sample's. */
  segment: Segment;
  /** For each note in `segment.notesB`: does it coincide with a reference note? */
  hits: boolean[];
  /** Where the passage sits in the imported file, in beats from its start. */
  beats: [number, number];
  /** Query note lengths divided by reference note lengths. */
  stretch: number;
};

export type MelodyVerdict = { state: MatchState; headline: string; reason: string; hint: string };

type Pair = { a: number; b: number };
type Alignment = { pairs: Pair[]; transposition: number; stretch: number; matched: number; melody: number; rhythm: number };

/** One note at a time: a chord keeps its top note, which is where a tune usually sits. */
export function topLine(notes: Note[]): Note[] {
  const ordered = [...notes].sort((x, y) => x.t - y.t || y.p - x.p);
  const line: Note[] = [];
  for (const note of ordered) {
    const last = line.at(-1);
    if (last && note.t - last.t < 0.02) continue;
    line.push(note);
  }
  return line;
}

/** A run in one direction by steps. It turns up everywhere, so matching it says little. */
export function isPlainRun(notes: Note[]): boolean {
  if (notes.length < 2) return true;
  const steps = notes.slice(1).map((note, i) => note.p - notes[i].p);
  return steps.every((step) => step > 0 && step <= 2) || steps.every((step) => step < 0 && step >= -2);
}

function median(values: number[]): number {
  if (!values.length) return 1;
  const sorted = [...values].sort((x, y) => x - y);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Time from each paired note to the next, query against reference. */
function lengthRatios(a: Note[], b: Note[], pairs: Pair[]): number[] {
  const ratios: number[] = [];
  for (let i = 1; i < pairs.length; i += 1) {
    const inA = a[pairs[i].a].t - a[pairs[i - 1].a].t;
    const inB = b[pairs[i].b].t - b[pairs[i - 1].b].t;
    if (inA > 0 && inB > 0) ratios.push(inB / inA);
  }
  return ratios;
}

function measure(a: Note[], b: Note[], pairs: Pair[], transposition: number): Alignment {
  const matched = pairs.filter((pair) => b[pair.b].p - a[pair.a].p === transposition).length;
  const span = pairs.length ? pairs[pairs.length - 1].b - pairs[0].b + 1 : 0;
  const extra = span - pairs.length;
  const ratios = lengthRatios(a, b, pairs);
  const stretch = median(ratios);
  const steady = ratios.filter((ratio) => ratio / stretch <= RHYTHM_SLACK && stretch / ratio <= RHYTHM_SLACK).length;
  return {
    pairs,
    transposition,
    stretch,
    matched,
    melody: matched / (a.length + extra),
    rhythm: a.length > 1 ? steady / (a.length - 1) : 0,
  };
}

function weight(alignment: Alignment): number {
  return alignment.melody * 0.7 + alignment.rhythm * 0.3;
}

/**
 * Best place for the whole reference line `a` inside `b`, over every key shift.
 * Both ends of `b` are free. Swapped, extra and missing notes each cost a little.
 */
export function alignLine(a: Note[], b: Note[]): Alignment | null {
  if (!a.length || !b.length) return null;
  const shifts = new Set<number>();
  for (const x of a) for (const y of b) shifts.add(y.p - x.p);

  const width = b.length + 1;
  const table = new Float64Array((a.length + 1) * width);
  let best: Alignment | null = null;

  for (const shift of [...shifts].sort((x, y) => Math.abs(x) - Math.abs(y) || x - y)) {
    for (let i = 1; i <= a.length; i += 1) {
      table[i * width] = i * GAP;
      for (let j = 1; j <= b.length; j += 1) {
        const paired = table[(i - 1) * width + j - 1] + (b[j - 1].p - a[i - 1].p === shift ? MATCH : SWAP);
        table[i * width + j] = Math.max(paired, table[(i - 1) * width + j] + GAP, table[i * width + j - 1] + GAP);
      }
    }
    const last = a.length * width;
    let top = -Infinity;
    for (let j = 1; j <= b.length; j += 1) top = Math.max(top, table[last + j]);
    for (let end = 1; end <= b.length; end += 1) {
      if (table[last + end] < top) continue;
      const pairs: Pair[] = [];
      let i = a.length;
      let j = end;
      while (i > 0 && j > 0) {
        const here = table[i * width + j];
        const same = b[j - 1].p - a[i - 1].p === shift;
        if (here === table[(i - 1) * width + j - 1] + (same ? MATCH : SWAP)) {
          i -= 1;
          j -= 1;
          pairs.push({ a: i, b: j });
        } else if (here === table[(i - 1) * width + j] + GAP) i -= 1;
        else j -= 1;
      }
      if (!pairs.length) continue;
      const candidate = measure(a, b, pairs.reverse(), shift);
      if (!best || weight(candidate) > weight(best) + 1e-9) best = candidate;
    }
  }
  return best;
}

function judge(a: Note[], found: Alignment): { state: MatchState; reason: string } {
  const count = `${found.matched} of ${a.length} notes`;
  if (found.melody < REVIEW.melody || found.rhythm < REVIEW.rhythm) {
    return {
      state: "low",
      reason:
        found.melody >= REVIEW.melody
          ? `${count} line up, but the rhythm is different. That is not enough to call it the same line.`
          : `At best ${count} line up in any key. Unrelated melodies reach that by chance.`,
    };
  }
  if (a.length < MIN_NOTES) {
    return { state: "low", reason: `${count} line up, but the passage is only ${a.length} notes long. Too short to matter on its own.` };
  }
  if (isPlainRun(a)) {
    return { state: "low", reason: `${count} line up, but the passage is a plain scale run. Common material is not evidence of copying.` };
  }
  if (found.melody >= STRONG.melody && found.rhythm >= STRONG.rhythm) {
    return { state: "strong", reason: `${count} match once the key is removed, and the rhythm follows.` };
  }
  return { state: "review", reason: `${count} match once the key is removed, with differences in the notes or the rhythm. A musicologist should judge it.` };
}

function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function compareSegment(segment: Segment, line: Note[], chords: boolean): MelodyMatch | null {
  const a = segment.notesA;
  const found = alignLine(a, line);
  if (!found) return null;

  const first = found.pairs[0].b;
  const last = found.pairs[found.pairs.length - 1].b;
  const partner = new Map(found.pairs.map((pair) => [pair.b, a[pair.a]]));
  // Put the passage on the reference grid: undo the stretch, then the typical offset.
  const offset = median(found.pairs.map((pair) => a[pair.a].t - line[pair.b].t / found.stretch));
  const placed = line.slice(first, last + 1).map((note, i) => {
    const ref = partner.get(first + i);
    const t = note.t / found.stretch + offset;
    return {
      hit: Boolean(ref && note.p - ref.p === found.transposition),
      note: { t: round3(Math.max(0, t)), d: round3(Math.max(note.d / found.stretch, 0.05)), p: note.p },
    };
  });

  const { state, reason } = judge(a, found);
  const beats: [number, number] = [line[first].t, line[last].t + line[last].d];
  const evidence: Evidence[] = [
    {
      kind: "transcription",
      text: `${line.length} notes read from the imported file${chords ? ", top note of each chord" : ""}. The reference passage has ${a.length}.`,
    },
    {
      kind: "alignment",
      text: `Best place: ${formatBeats(beats)}. ${found.matched} of ${a.length} notes match and ${Math.round(found.rhythm * (a.length - 1))} of ${a.length - 1} note-to-note lengths keep the same proportion.`,
    },
  ];

  return {
    segment: {
      ...segment,
      state,
      reason,
      scores: { melody: found.melody, rhythm: found.rhythm, harmony: 0, lyrics: 0, sound: 0 },
      transposition: found.transposition,
      tempoRatio: 1 / found.stretch,
      notesB: placed.map((item) => item.note),
      evidence,
    },
    hits: placed.map((item) => item.hit),
    beats,
    stretch: found.stretch,
  };
}

/** Compare an imported melody with every passage of a case. Null when there is nothing to compare. */
export function compareMelody(segments: Segment[], notes: Note[]): MelodyMatch[] | null {
  const line = topLine(notes);
  if (!line.length) return null;
  const matches: MelodyMatch[] = [];
  for (const segment of segments) {
    const match = compareSegment(segment, line, line.length < notes.length);
    if (!match) return null;
    matches.push(match);
  }
  return matches;
}

/** The verdict for an imported melody: the clearest passage speaks for the report. */
export function verdictFor(matches: MelodyMatch[]): MelodyVerdict {
  const scope = `Only melody and rhythm were compared, with the ${matches.length === 1 ? "one passage" : `${matches.length} passages`} in this report.`;
  const pick = (state: MatchState) =>
    matches
      .filter((match) => match.segment.state === state)
      .sort((x, y) => y.segment.scores.melody - x.segment.scores.melody)[0]?.segment;
  const strong = pick("strong");
  if (strong) {
    return {
      state: "strong",
      headline: `The imported melody contains the reference line “${strong.label}”`,
      reason: `${strong.reason} ${scope}`,
      hint: "The same line after key and note lengths are removed. How common it is was not checked.",
    };
  }
  const review = pick("review");
  if (review) {
    return {
      state: "review",
      headline: `The imported melody comes close to the reference line “${review.label}”`,
      reason: `${review.reason} ${scope}`,
      hint: "Related material. A musicologist should listen before anyone decides.",
    };
  }
  return {
    state: "low",
    headline: "No distinctive passage of the reference turns up in the imported melody",
    reason: `Too few notes line up, or the passage is too short or too plain to count. ${scope}`,
    hint: "Nothing here stands out on melody and rhythm.",
  };
}

/** Beats are counted from 1, the way a musician counts them. */
export function formatBeats([start, end]: [number, number]): string {
  return `beats ${Math.floor(start) + 1}–${Math.max(Math.floor(start) + 1, Math.ceil(end))}`;
}

export function formatStretch(stretch: number): string {
  return Math.abs(stretch - 1) < 0.02 ? "same lengths" : `×${stretch.toFixed(2)} lengths`;
}
