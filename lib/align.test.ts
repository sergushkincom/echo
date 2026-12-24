import assert from "node:assert/strict";
import test from "node:test";
import { compareMelody, isPlainRun, topLine, verdictFor } from "./align";
import { CASES } from "./mock";
import type { Note, Segment } from "./types";

const [hook, , , run] = CASES[0].segments;
const chords = CASES[1].segments[1];

const move = (notes: Note[], semis: number, at = 0, stretch = 1): Note[] =>
  notes.map((note) => ({ t: at + note.t * stretch, d: note.d * stretch, p: note.p + semis }));

const only = (segment: Segment, notes: Note[]) => {
  const matches = compareMelody([segment], notes);
  assert.ok(matches);
  return matches[0];
};

const filler: Note[] = [48, 55, 50, 57, 52, 48, 59, 53].map((p, i) => ({ t: i, d: 1, p }));

test("finds the line in another key, later in the file, at half speed", () => {
  const match = only(hook, [...filler, ...move(hook.notesA, -5, 8, 2)]);
  assert.equal(match.segment.state, "strong");
  assert.equal(match.segment.transposition, -5);
  assert.equal(match.stretch, 2);
  assert.deepEqual(match.beats, [8, 24]);
  assert.equal(match.segment.scores.melody, 1);
  assert.equal(match.segment.scores.rhythm, 1);
  assert.ok(match.hits.every(Boolean));
  assert.deepEqual(
    match.segment.notesB.map((note) => note.t),
    hook.notesA.map((note) => note.t),
  );
});

test("a changed note is marked and the rest still match", () => {
  const notes = move(hook.notesA, 2);
  notes[9] = { ...notes[9], p: notes[9].p + 1 };
  const match = only(hook, notes);
  assert.equal(match.segment.state, "strong");
  assert.deepEqual(match.hits.flatMap((hit, i) => (hit ? [] : [i])), [9]);
});

test("an extra and a missing note do not break the line", () => {
  const notes = move(hook.notesA, 0);
  notes.splice(4, 1);
  notes.push({ t: 6.75, d: 0.25, p: 84 });
  const match = only(hook, notes);
  assert.equal(match.segment.transposition, 0);
  assert.equal(match.hits.filter(Boolean).length, 10);
  assert.notEqual(match.segment.state, "low");
});

test("same pitches in another rhythm are not a match", () => {
  const lengths = [2, 0.25, 0.25, 3, 0.5, 0.25, 4, 0.25, 1, 0.25, 2];
  let t = 0;
  const notes = hook.notesA.map((note, i) => {
    const placed = { t, d: lengths[i], p: note.p };
    t += lengths[i];
    return placed;
  });
  const match = only(hook, notes);
  assert.equal(match.segment.scores.melody, 1);
  assert.equal(match.segment.state, "low");
  assert.match(match.segment.reason, /rhythm is different/);
});

test("a scale run and a four-note loop stay low even when every note matches", () => {
  assert.ok(isPlainRun(run.notesA));
  assert.ok(!isPlainRun(hook.notesA));
  assert.equal(only(run, run.notesA).segment.state, "low");
  const loop = only(chords, chords.notesA);
  assert.equal(loop.segment.state, "low");
  assert.match(loop.segment.reason, /4 notes long/);
});

test("an unrelated melody gives a low verdict", () => {
  const matches = compareMelody(CASES[0].segments, filler);
  assert.ok(matches);
  const verdict = verdictFor(matches);
  assert.equal(verdict.state, "low");
  assert.match(verdict.reason, /Only melody and rhythm/);
});

test("the clearest passage speaks for the report", () => {
  const matches = compareMelody(CASES[0].segments, move(hook.notesA, 3));
  assert.ok(matches);
  const verdict = verdictFor(matches);
  assert.equal(verdict.state, "strong");
  assert.match(verdict.headline, /Chorus hook/);
});

test("a chord keeps its top note, and no notes means no comparison", () => {
  assert.deepEqual(
    topLine([{ t: 0, d: 1, p: 60 }, { t: 0, d: 1, p: 67 }, { t: 1, d: 1, p: 62 }]).map((note) => note.p),
    [67, 62],
  );
  assert.equal(compareMelody([hook], []), null);
});
