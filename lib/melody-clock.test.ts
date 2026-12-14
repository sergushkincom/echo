import assert from "node:assert/strict";
import test from "node:test";
import {
  NOTE_HEARD,
  beatNow,
  excerptLengthBeats,
  noteIsSounding,
  passagePosition,
  playheadProgress,
  voiceIncludes,
} from "./melody-clock";

test("excerpt length is the latest written note end", () => {
  assert.equal(
    excerptLengthBeats([
      { t: 0, d: 0.5, p: 60 },
      { t: 6.5, d: 1.5, p: 69 },
    ]),
    8,
  );
  assert.equal(excerptLengthBeats([]), 0);
});

test("beat follows the audio clock, including the preroll", () => {
  assert.equal(beatNow(11, 10, 120), 2);
  assert.ok(beatNow(10, 10.05, 120) < 0);
});

test("playhead progress is linear and clamped", () => {
  assert.equal(playheadProgress(-0.2, 8), 0);
  assert.equal(playheadProgress(0, 8), 0);
  assert.equal(playheadProgress(2, 8), 0.25);
  assert.equal(playheadProgress(8, 8), 1);
  assert.equal(playheadProgress(9, 8), 1);
  assert.equal(playheadProgress(1, 0), 0);
});

test("a note lights only while it is audible", () => {
  const note = { t: 1, d: 1, p: 60 };
  assert.equal(noteIsSounding(note, 0.999), false);
  assert.equal(noteIsSounding(note, 1), true);
  assert.equal(noteIsSounding(note, 1 + NOTE_HEARD - 1e-9), true);
  assert.equal(noteIsSounding(note, 1 + NOTE_HEARD), false);
  assert.equal(noteIsSounding(note, 2), false);
});

test("the same progress lands on each passage", () => {
  assert.equal(passagePosition(52, 61.2, 0), 52);
  assert.equal(passagePosition(52, 61.2, 1), 61.2);
  assert.equal(passagePosition(47, 55.9, 0.5), 51.45);
});

test("a solo voice does not light the other part", () => {
  assert.equal(voiceIncludes("a", "a"), true);
  assert.equal(voiceIncludes("a", "b"), false);
  assert.equal(voiceIncludes("both", "b"), true);
});
