import type { Case, Note } from "./types";

/*
 * Mock data. Every track, artist, person and number below is fictional and exists only to show the interface.
 * Melodies are written for this demo; none is taken from a real recording.
 */

const n = (t: number, d: number, p: number): Note => ({ t, d, p });

/** Shift a melody by semitones and optionally swap single notes (index → new pitch). */
function variant(notes: Note[], semis: number, swaps: Record<number, number> = {}, stretch = 1): Note[] {
  return notes.map((note, i) => ({
    t: +(note.t * stretch).toFixed(3),
    d: +(note.d * stretch).toFixed(3),
    p: (swaps[i] ?? note.p) + semis,
  }));
}

// Hook of the fictional reference "Northern Lights" (C major).
const HOOK: Note[] = [
  n(0, 0.5, 67), n(0.5, 0.5, 69), n(1, 1, 71), n(2, 0.5, 74), n(2.5, 0.5, 72),
  n(3, 1, 71), n(4, 0.5, 69), n(4.5, 0.5, 67), n(5, 1, 64), n(6, 0.5, 67), n(6.5, 1.5, 69),
];

// Verse line of "Northern Lights".
const VERSE: Note[] = [
  n(0, 1, 60), n(1, 0.5, 60), n(1.5, 0.5, 62), n(2, 1, 64), n(3, 1, 62),
  n(4, 0.5, 60), n(4.5, 0.5, 59), n(5, 1, 57), n(6, 2, 60),
];

// A stepwise scale run: the kind of material that appears in thousands of songs.
const RUN: Note[] = [n(0, 0.5, 72), n(0.5, 0.5, 71), n(1, 0.5, 69), n(1.5, 0.5, 67), n(2, 0.5, 65), n(2.5, 0.5, 64), n(3, 1, 62), n(4, 2, 60)];

// Hook of "Paper Boats" (A minor) and a progression-only cousin.
const BOATS: Note[] = [
  n(0, 1, 69), n(1, 0.5, 72), n(1.5, 0.5, 71), n(2, 1, 69), n(3, 1, 64),
  n(4, 0.5, 65), n(4.5, 0.5, 64), n(5, 1, 62), n(6, 2, 64),
];

const SOMMER: Note[] = [
  n(0, 0.5, 62), n(0.5, 0.5, 66), n(1, 1, 69), n(2, 0.5, 71), n(2.5, 0.5, 69),
  n(3, 1, 66), n(4, 1, 64), n(5, 0.5, 66), n(5.5, 0.5, 64), n(6, 2, 62),
];

export const CASES: Case[] = [
  {
    id: "northern-lights-glasshouse",
    title: "Chorus hook in “Glasshouse”",
    createdAt: "2026-11-28T09:12:00+01:00",
    updatedAt: "2026-12-03T16:40:00+01:00",
    requester: "Publisher claim · Lina Hartmann",
    status: "open",
    reference: {
      id: "trk-nl",
      title: "Northern Lights",
      artist: "Mira Vale",
      year: 2019,
      durationSec: 214,
      key: "C major",
      bpm: 104,
      source: "Catalogue",
      seed: 7,
    },
    query: {
      id: "trk-gh",
      title: "Glasshouse",
      artist: "Kade & the Low",
      year: 2026,
      durationSec: 198,
      key: "D major",
      bpm: 108,
      source: "Upload",
      seed: 19,
    },
    verdict: {
      state: "strong",
      headline: "The chorus hook is the same melody, moved up a tone",
      reason:
        "10 of 11 notes match after removing the +2 semitone shift, with the same rhythm and the same position in the bar. The melody repeats in every chorus. The verse overlap is weak and the scale run is common material.",
    },
    segments: [
      {
        id: "s1",
        label: "Chorus hook",
        a: [52, 61.2],
        b: [47, 55.9],
        state: "strong",
        reason: "10 of 11 notes and the full rhythm match after transposing by +2. Not found as a whole in prior art.",
        scores: { melody: 0.93, harmony: 0.71, rhythm: 0.88, lyrics: 0.12, sound: 0.22 },
        transposition: 2,
        tempoRatio: 1.04,
        notesA: HOOK,
        notesB: variant(HOOK, 2, { 9: 69 }),
        priorArt: {
          count: 0,
          note: "No earlier work in the demo catalogue contains this 11-note line. Fragments of 4 notes appear often.",
          examples: [],
        },
        evidence: [
          { kind: "transcription", text: "Melody transcribed from the isolated vocal stem in both tracks; 11 notes in the reference, 11 in the query." },
          { kind: "alignment", text: "Best alignment at +2 semitones and ×1.04 tempo. Only note 10 differs (G → A)." },
          { kind: "alignment", text: "The same line repeats in 3 choruses of the query: 0:47, 1:35, 2:31." },
          { kind: "metadata", text: "Reference released 2019 and registered in the catalogue; query uploaded 28.11.2026." },
        ],
      },
      {
        id: "s2",
        label: "Chorus hook, last chorus",
        a: [148, 157.2],
        b: [151, 159.9],
        state: "strong",
        reason: "The same line as segment 1, sung an octave higher. It confirms the repetition; it adds no new material.",
        scores: { melody: 0.9, harmony: 0.68, rhythm: 0.86, lyrics: 0.1, sound: 0.2 },
        transposition: 14,
        tempoRatio: 1.04,
        notesA: HOOK,
        notesB: variant(HOOK, 14, { 9: 69 }),
        priorArt: {
          count: 0,
          note: "Same line as segment 1.",
          examples: [],
        },
        evidence: [
          { kind: "alignment", text: "Aligned at +14 semitones (an octave plus a tone) and ×1.04 tempo." },
          { kind: "audio", text: "Different production: piano and pads in the reference, guitars in the query. The sound does not match." },
        ],
      },
      {
        id: "s3",
        label: "Verse line",
        a: [18, 27.2],
        b: [14, 22.8],
        state: "review",
        reason: "The contour is similar but 4 of 9 notes differ. A musicologist should judge whether this is more than chance.",
        scores: { melody: 0.58, harmony: 0.64, rhythm: 0.7, lyrics: 0.05, sound: 0.18 },
        transposition: 2,
        tempoRatio: 1.04,
        notesA: VERSE,
        notesB: variant(VERSE, 2, { 2: 64, 4: 64, 6: 60, 7: 59 }),
        priorArt: {
          count: 12,
          note: "The opening interval pattern appears in 12 earlier works in the demo catalogue.",
          examples: ["Quiet Harbour (2004)", "Small Hours (2011)", "Velvet Room (2016)"],
        },
        evidence: [
          { kind: "transcription", text: "5 of 9 notes match after transposition; rhythm matches in 7 of 9 positions." },
          { kind: "alignment", text: "Contour: up–flat–up–down in both, a very common shape." },
        ],
      },
      {
        id: "s4",
        label: "Bridge scale run",
        a: [118, 124],
        b: [124, 129.8],
        state: "low",
        reason: "A falling major scale. It is common material, so on its own it is not evidence of copying.",
        scores: { melody: 0.82, harmony: 0.4, rhythm: 0.66, lyrics: 0, sound: 0.15 },
        transposition: 2,
        tempoRatio: 1.04,
        notesA: RUN,
        notesB: variant(RUN, 2),
        priorArt: {
          count: 340,
          note: "Stepwise scale runs like this appear in 340 earlier works in the demo catalogue.",
          examples: ["Morning Line (1987)", "Slow Train (1999)", "Glass Bells (2008)"],
        },
        evidence: [{ kind: "alignment", text: "High note match, but the line is a plain scale: high similarity, low significance." }],
      },
    ],
  },
  {
    id: "paper-boats-harbour",
    title: "Progression and hook in “Harbour”",
    createdAt: "2026-12-01T11:30:00+01:00",
    updatedAt: "2026-12-02T10:05:00+01:00",
    requester: "Member enquiry · Jonas Brettschneider",
    status: "open",
    reference: {
      id: "trk-pb",
      title: "Paper Boats",
      artist: "Elin Moor",
      year: 2015,
      durationSec: 232,
      key: "A minor",
      bpm: 92,
      source: "Catalogue",
      seed: 31,
    },
    query: {
      id: "trk-hb",
      title: "Harbour",
      artist: "Northfield",
      year: 2026,
      durationSec: 205,
      key: "A minor",
      bpm: 92,
      source: "Upload",
      seed: 44,
    },
    verdict: {
      state: "review",
      headline: "Same chords, a related but different melody",
      reason:
        "Both songs use the same four-chord loop, which is common in pop. The hook shares its first three notes and then goes elsewhere. This needs an expert ear, not an automatic answer.",
    },
    segments: [
      {
        id: "s1",
        label: "Hook",
        a: [61, 69.7],
        b: [55, 63.7],
        state: "review",
        reason: "The first 3 notes match, the rest differ. Same chords underneath.",
        scores: { melody: 0.55, harmony: 0.92, rhythm: 0.74, lyrics: 0.2, sound: 0.31 },
        transposition: 0,
        tempoRatio: 1,
        notesA: BOATS,
        notesB: variant(BOATS, 0, { 3: 71, 4: 72, 5: 71, 6: 69, 7: 67 }),
        priorArt: {
          count: 58,
          note: "The opening three notes over this progression appear in 58 earlier works in the demo catalogue.",
          examples: ["Low Tide (2002)", "Lanterns (2013)"],
        },
        evidence: [
          { kind: "transcription", text: "3 of 9 notes match in the same position; the line then rises where the reference falls." },
          { kind: "alignment", text: "Chord loop i–VI–III–VII in both, same key, same tempo." },
          { kind: "lyrics", text: "No shared lines. One shared word (“water”) in the hook." },
        ],
      },
      {
        id: "s2",
        label: "Chord loop",
        a: [8, 28],
        b: [6, 26],
        state: "low",
        reason: "A very common four-chord loop. Harmony alone is rarely enough.",
        scores: { melody: 0.2, harmony: 0.95, rhythm: 0.6, lyrics: 0, sound: 0.35 },
        transposition: 0,
        tempoRatio: 1,
        notesA: [n(0, 2, 57), n(2, 2, 53), n(4, 2, 60), n(6, 2, 55)],
        notesB: [n(0, 2, 57), n(2, 2, 53), n(4, 2, 60), n(6, 2, 55)],
        priorArt: {
          count: 1200,
          note: "This loop appears in 1,200 earlier works in the demo catalogue.",
          examples: ["Too many to list"],
        },
        evidence: [{ kind: "alignment", text: "Root notes of the loop shown. Identical in both tracks." }],
      },
    ],
  },
  {
    id: "sommerlicht-untitled",
    title: "Upload resembling “Sommerlicht”",
    createdAt: "2026-12-03T08:02:00+01:00",
    updatedAt: "2026-12-03T08:04:00+01:00",
    requester: "Monitoring alert",
    status: "open",
    reference: {
      id: "trk-sl",
      title: "Sommerlicht",
      artist: "Theo Brandl",
      year: 2021,
      durationSec: 188,
      key: "D major",
      bpm: 120,
      source: "Catalogue",
      seed: 52,
    },
    query: {
      id: "trk-un",
      title: "untitled_0412.wav",
      artist: "Unknown uploader",
      year: 2026,
      durationSec: 176,
      key: "D major",
      bpm: 120,
      source: "Upload",
      seed: 63,
      signal: "Provenance signal: possibly AI-generated (demo)",
    },
    verdict: {
      state: "strong",
      headline: "Melody and arrangement follow the reference closely",
      reason:
        "The main melody matches 9 of 10 notes in the same key and tempo, and the instrument sound is close too. The upload also carries a possible AI-generated signal. The signal is context, not proof.",
    },
    segments: [
      {
        id: "s1",
        label: "Main theme",
        a: [30, 38],
        b: [28, 36],
        state: "strong",
        reason: "9 of 10 notes, same key, same tempo, similar instrument sound.",
        scores: { melody: 0.9, harmony: 0.83, rhythm: 0.91, lyrics: 0, sound: 0.77 },
        transposition: 0,
        tempoRatio: 1,
        notesA: SOMMER,
        notesB: variant(SOMMER, 0, { 7: 67 }),
        priorArt: { count: 1, note: "One earlier work shares the first five notes.", examples: ["Field Song (1996)"] },
        evidence: [
          { kind: "alignment", text: "Aligned at 0 semitones and ×1.00 tempo; one note differs." },
          { kind: "audio", text: "Timbre embedding close: plucked strings and soft synth pad in both." },
          { kind: "metadata", text: "Upload has no songwriter credits and no ISWC." },
        ],
      },
      {
        id: "s2",
        label: "Main theme, repeat",
        a: [94, 102],
        b: [88, 96],
        state: "strong",
        reason: "Repeat of the main theme with the same arrangement.",
        scores: { melody: 0.88, harmony: 0.8, rhythm: 0.9, lyrics: 0, sound: 0.74 },
        transposition: 0,
        tempoRatio: 1,
        notesA: SOMMER,
        notesB: variant(SOMMER, 0, { 7: 67, 9: 64 }),
        priorArt: { count: 1, note: "Same as segment 1.", examples: ["Field Song (1996)"] },
        evidence: [{ kind: "alignment", text: "8 of 10 notes match." }],
      },
    ],
  },
  {
    id: "glass-bells-kite",
    title: "Intro of “Kite”",
    createdAt: "2026-11-20T14:44:00+01:00",
    updatedAt: "2026-11-24T09:10:00+01:00",
    requester: "Publisher claim · Lina Hartmann",
    status: "dismissed",
    reference: {
      id: "trk-gb",
      title: "Glass Bells",
      artist: "The Arbours",
      year: 2008,
      durationSec: 201,
      key: "F major",
      bpm: 98,
      source: "Catalogue",
      seed: 71,
    },
    query: {
      id: "trk-kt",
      title: "Kite",
      artist: "Juno Feld",
      year: 2026,
      durationSec: 187,
      key: "G major",
      bpm: 100,
      source: "Upload",
      seed: 83,
    },
    verdict: {
      state: "low",
      headline: "Only a common scale run in the intro",
      reason: "The single match is a falling scale that appears in hundreds of earlier works. Nothing else aligns.",
    },
    segments: [
      {
        id: "s1",
        label: "Intro run",
        a: [2, 8],
        b: [4, 9.8],
        state: "low",
        reason: "Common material: a falling major scale.",
        scores: { melody: 0.8, harmony: 0.35, rhythm: 0.6, lyrics: 0, sound: 0.2 },
        transposition: 2,
        tempoRatio: 1.02,
        notesA: variant(RUN, -7),
        notesB: variant(RUN, -5),
        priorArt: {
          count: 340,
          note: "Appears in 340 earlier works in the demo catalogue.",
          examples: ["Morning Line (1987)", "Slow Train (1999)"],
        },
        evidence: [{ kind: "alignment", text: "Plain scale; high similarity, low significance." }],
      },
    ],
  },
];

export function getCase(id: string): Case | undefined {
  return CASES.find((item) => item.id === id);
}
