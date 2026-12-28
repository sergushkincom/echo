"use client";

import clsx from "clsx";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { noteIsSounding, voiceIncludes } from "@/lib/melody-clock";
import { formatSemitones, noteName } from "@/lib/format";
import type { Note, Segment } from "@/lib/types";
import { Playhead, placePlayhead } from "@/components/playhead";
import { usePlayhead, usePlayback, type PlayheadClock, type Voice } from "@/components/playback";

const LIGHT_MS = 70;
const TRAIL_FADE_MS = 280;
const RANGE_MS = 260;

type Motion = "rest" | "range" | "slide" | "light";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function slideMs(semitones: number) {
  return Math.min(960, 640 + Math.abs(semitones) * 22);
}

function matchKey(note: Note) {
  return `${note.t}:${note.p}`;
}

function pitchBounds(notesA: Note[], notesB: Note[], shift: number) {
  const pitches = [...notesA.map((note) => note.p), ...notesB.map((note) => note.p + shift)];
  return { low: Math.min(...pitches) - 1, high: Math.max(...pitches) + 1 };
}

/**
 * Melody evidence: both transcriptions on one grid.
 * With "Remove key shift" on, the query is moved back into the reference key, so matching notes sit on top of each other
 * and the differences stand out (dashed outline). Checking the box slides the query notes into that key.
 */
export function PianoRoll({
  segment,
  bpm,
  imported = false,
  onHearTrack,
}: {
  segment: Segment;
  bpm: number;
  imported?: boolean;
  onHearTrack?: (side: "a" | "b") => void;
}) {
  const [aligned, setAligned] = useState(true);
  const [shiftT, setShiftT] = useState(1);
  const [rangeT, setRangeT] = useState(0);
  const [motion, setMotion] = useState<Motion>("rest");
  const [litCount, setLitCount] = useState(Number.POSITIVE_INFINITY);
  const [trail, setTrail] = useState(0);
  const shiftTRef = useRef(1);
  const rangeTRef = useRef(0);
  const alignedRef = useRef(true);
  const animRef = useRef(0);
  const frameRef = useRef(0);
  const timerRef = useRef(0);

  const alignShift = imported ? 0 : -segment.transposition;
  const restShift = imported || aligned ? alignShift : 0;
  const liveShift = imported ? 0 : alignShift * shiftT;
  const notesB = segment.notesB.map((note) => ({ ...note, p: note.p + liveShift }));
  const alignedNotesB = segment.notesB.map((note) => ({ ...note, p: note.p + alignShift }));
  const restNotesB = segment.notesB.map((note) => ({ ...note, p: note.p + restShift }));

  const queryBounds = pitchBounds(segment.notesA, segment.notesB, 0);
  const alignedBounds = pitchBounds(segment.notesA, segment.notesB, alignShift);
  const expandedLow = Math.min(queryBounds.low, alignedBounds.low);
  const expandedHigh = Math.max(queryBounds.high, alignedBounds.high);
  const low = alignedBounds.low + (expandedLow - alignedBounds.low) * rangeT;
  const high = alignedBounds.high + (expandedHigh - alignedBounds.high) * rangeT;
  const topPitch = Math.ceil(high);
  const bottomPitch = Math.floor(low);
  const beats = Math.ceil(Math.max(...[...segment.notesA, ...segment.notesB].map((note) => note.t + note.d)));
  const rows = topPitch - bottomPitch + 1;
  const alignedRows = alignedBounds.high - alignedBounds.low + 1;

  const VW = 640;
  const LABEL = 36;
  const rowH = Math.max(8, Math.min(16, 200 / alignedRows));
  const px = (value: number) => Math.round(value * 100) / 100;
  const VH = px((high - low + 1) * rowH);
  const x = (beat: number) => px(LABEL + (beat / beats) * (VW - LABEL - 4));
  const y = (pitch: number) => px((high - pitch) * rowH);

  const aKeys = new Set(segment.notesA.map(matchKey));
  const alignedHits = alignedNotesB.map((note) => aKeys.has(matchKey(note)));
  const restHits = restNotesB.map((note) => aKeys.has(matchKey(note)));
  const matched = alignedHits.filter(Boolean).length;
  const matchOrder = alignedHits.flatMap((hit, i) => (hit ? [i] : []));
  const shownMatches =
    motion === "light" || (aligned && (motion === "rest" || motion === "range"))
      ? Math.min(litCount, matched)
      : aligned && motion === "slide"
        ? 0
        : restHits.filter(Boolean).length;

  const svgRef = useRef<SVGSVGElement>(null);
  const headRef = useRef<SVGGElement>(null);

  function stopMotion() {
    animRef.current += 1;
    cancelAnimationFrame(frameRef.current);
    window.clearTimeout(timerRef.current);
  }

  function settle(nextAligned: boolean) {
    const nextT = nextAligned ? 1 : 0;
    const nextRange = nextAligned ? 0 : 1;
    shiftTRef.current = nextT;
    rangeTRef.current = nextRange;
    alignedRef.current = nextAligned;
    setShiftT(nextT);
    setRangeT(nextRange);
    setTrail(0);
    setMotion("rest");
    setLitCount(nextAligned ? Number.POSITIVE_INFINITY : 0);
  }

  function animateRange(token: number, to: number, then: () => void) {
    const from = rangeTRef.current;
    if (from === to) {
      then();
      return;
    }
    setMotion("range");
    const start = performance.now();
    const tick = (now: number) => {
      if (token !== animRef.current) return;
      const t = Math.min(1, (now - start) / RANGE_MS);
      const next = from + (to - from) * easeInOutCubic(t);
      rangeTRef.current = next;
      setRangeT(next);
      if (t < 1) frameRef.current = requestAnimationFrame(tick);
      else then();
    };
    frameRef.current = requestAnimationFrame(tick);
  }

  function fadeTrail(token: number, then: () => void) {
    const start = performance.now();
    const tick = (now: number) => {
      if (token !== animRef.current) return;
      const t = Math.min(1, (now - start) / TRAIL_FADE_MS);
      setTrail(1 - t);
      if (t < 1) frameRef.current = requestAnimationFrame(tick);
      else then();
    };
    frameRef.current = requestAnimationFrame(tick);
  }

  function lightMatches(token: number) {
    setMotion("light");
    setLitCount(0);
    fadeTrail(token, () => undefined);
    if (matched === 0) {
      timerRef.current = window.setTimeout(() => animateRange(token, 0, () => settle(true)), TRAIL_FADE_MS);
      return;
    }
    let lit = 0;
    const step = () => {
      if (token !== animRef.current) return;
      lit += 1;
      setLitCount(lit);
      if (lit < matched) timerRef.current = window.setTimeout(step, LIGHT_MS);
      else timerRef.current = window.setTimeout(() => animateRange(token, 0, () => settle(true)), TRAIL_FADE_MS);
    };
    timerRef.current = window.setTimeout(step, LIGHT_MS);
  }

  function slideTo(nextAligned: boolean) {
    stopMotion();
    const token = animRef.current;
    const from = shiftTRef.current;
    const to = nextAligned ? 1 : 0;
    alignedRef.current = nextAligned;
    setAligned(nextAligned);
    setLitCount(0);

    if (imported || alignShift === 0 || prefersReducedMotion() || from === to) {
      settle(nextAligned);
      return;
    }

    const startSlide = () => {
      if (token !== animRef.current) return;
      setMotion("slide");
      setTrail(1);
      const start = performance.now();
      const duration = slideMs(segment.transposition);
      const tick = (now: number) => {
        if (token !== animRef.current) return;
        const t = Math.min(1, (now - start) / duration);
        const next = from + (to - from) * easeInOutCubic(t);
        shiftTRef.current = next;
        setShiftT(next);
        if (t < 1) frameRef.current = requestAnimationFrame(tick);
        else if (nextAligned) lightMatches(token);
        else fadeTrail(token, () => settle(false));
      };
      frameRef.current = requestAnimationFrame(tick);
    };

    if (nextAligned) startSlide();
    else animateRange(token, 1, startSlide);
  }

  useEffect(() => {
    stopMotion();
    settle(alignedRef.current);
  }, [segment.id, imported, segment.transposition]);

  useEffect(() => {
    return () => stopMotion();
  }, []);

  usePlayhead((clock) => {
    const playing = Boolean(clock && clock.segmentId === segment.id && clock.beat >= 0);
    placePlayhead(headRef.current, playing && clock ? x(Math.min(clock.beat, beats)) : x(0), playing);
    paintSoundingNotes(svgRef.current, playing ? clock : null);
  });

  const counter =
    imported || (aligned && motion !== "slide")
      ? `${shownMatches} of ${segment.notesA.length} notes coincide`
      : motion === "slide" && aligned
        ? `0 of ${segment.notesA.length} notes coincide`
        : `query at ${formatSemitones(segment.transposition)}`;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <h3 className="type-subhead">Melody, note by note</h3>
        <span className="font-mono text-[13px] tabular-nums text-muted">{counter}</span>
        {imported ? (
          <span className="ml-auto text-[13px] text-muted">Imported pitches, unmoved</span>
        ) : (
          <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-[13px] text-muted">
            <input
              type="checkbox"
              checked={aligned}
              onChange={(event) => slideTo(event.target.checked)}
              className="size-3.5 accent-[var(--ink)]"
            />
            Remove key shift ({formatSemitones(segment.transposition)})
          </label>
        )}
      </div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VW} ${VH}`}
        className="well h-auto w-full"
        role="img"
        aria-label={
          imported
            ? `Piano roll. Reference notes are the sample, drawn solid. Query notes are the imported transcription. ${matched} of ${segment.notesA.length} notes coincide.`
            : `Piano roll. Reference notes are solid. Query notes are amber on the lower half when they coincide, and a dashed outline when they differ. ${matched} of ${segment.notesA.length} notes coincide after removing the key shift.`
        }
      >
        {Array.from({ length: rows }, (_, i) => {
          const pitch = topPitch - i;
          const black = [1, 3, 6, 8, 10].includes(((pitch % 12) + 12) % 12);
          return (
            <g key={pitch}>
              <rect x={LABEL} y={y(pitch)} width={VW - LABEL} height={rowH} fill={black ? "var(--paper)" : "transparent"} opacity={black ? 0.55 : 1} />
              {pitch % 12 === 0 || pitch % 12 === 7 ? (
                <text x={4} y={y(pitch) + rowH * 0.75} fontSize={9} fill="var(--muted)" fontFamily="var(--font-mono)">
                  {noteName(pitch)}
                </text>
              ) : null}
            </g>
          );
        })}
        {Array.from({ length: beats + 1 }, (_, beat) => (
          <line
            key={beat}
            x1={x(beat)}
            x2={x(beat)}
            y1={0}
            y2={VH}
            stroke="var(--rule)"
            strokeWidth={beat % 4 === 0 ? 1 : 0.5}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {segment.notesA.map((note, i) => (
          <rect
            key={`a${i}`}
            className="roll-note"
            data-sound="a"
            data-t={note.t}
            data-d={note.d}
            x={x(note.t) + 1}
            y={y(note.p) + 1}
            width={px(Math.max(1.5, x(note.t + note.d) - x(note.t) - 2))}
            height={px(rowH - 2)}
            fill="var(--ink)"
            opacity={0.92}
          />
        ))}
        {trail > 0
          ? segment.notesB.map((note, i) => {
              const fromY = y(note.p) + rowH / 2;
              const nowY = y(notesB[i].p) + rowH / 2;
              const dir = Math.sign(nowY - fromY);
              const wake = Math.min(Math.abs(nowY - fromY), rowH * 1.7);
              const noteW = Math.max(1.5, x(note.t + note.d) - x(note.t) - 5);
              const streakW = Math.max(1.2, noteW * 0.28);
              return (
                <rect
                  key={`t${i}`}
                  className="roll-trail"
                  x={px(x(note.t) + 1.5 + (noteW - streakW) / 2)}
                  y={px(dir >= 0 ? nowY - wake : nowY)}
                  width={px(streakW)}
                  height={px(Math.max(0.8, wake))}
                  fill="var(--muted)"
                  opacity={0.2 * trail}
                />
              );
            })
          : null}
        {notesB.map((note, i) => {
          const landed = motion === "rest" || motion === "light" || (motion === "range" && aligned);
          const hit = landed && (motion === "light" ? alignedHits[i] && matchOrder.indexOf(i) < litCount : aligned ? alignedHits[i] : restHits[i]);
          const pendingHit = motion === "light" && alignedHits[i] && !hit;
          return (
            <rect
              key={`b${i}`}
              className="roll-note"
              data-sound="b"
              data-t={note.t}
              data-d={note.d}
              data-hit={hit ? "true" : undefined}
              data-miss={hit ? undefined : "true"}
              x={x(note.t) + 1.5}
              y={px(hit ? y(note.p) + rowH / 2 : y(note.p) + 1.5)}
              width={px(Math.max(1.5, x(note.t + note.d) - x(note.t) - 3))}
              height={px(hit ? rowH / 2 - 1.5 : rowH - 3)}
              fill={hit ? "var(--mark)" : "none"}
              stroke={hit ? "var(--mark)" : pendingHit ? "var(--ink)" : "var(--muted)"}
              strokeWidth={1}
              strokeDasharray={hit ? undefined : "3 2"}
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
        <Playhead y1={0} y2={VH} headRef={headRef} />
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-muted">
        <Legend swatch="ref" text="Reference" />
        <Legend swatch="hit" text="Query, same note" />
        <Legend swatch="diff" text="Query, different note" />
        <MelodyPlayer segment={segment} bpm={bpm} imported={imported} onHearTrack={onHearTrack} />
      </div>
    </div>
  );
}

function paintSoundingNotes(svg: SVGSVGElement | null, clock: PlayheadClock | null) {
  if (!svg) return;
  const beat = clock && clock.beat >= 0 ? clock.beat : null;
  const voice = clock?.voice ?? null;
  for (const node of svg.querySelectorAll<SVGRectElement>(".roll-note")) {
    const part = node.dataset.sound;
    const t = Number(node.dataset.t);
    const d = Number(node.dataset.d);
    const on =
      beat != null &&
      voice != null &&
      (part === "a" || part === "b") &&
      voiceIncludes(voice, part) &&
      Number.isFinite(t) &&
      Number.isFinite(d) &&
      noteIsSounding({ t, d, p: 0 }, beat);
    if (on) {
      if (node.getAttribute("data-on") !== "true") node.setAttribute("data-on", "true");
    } else if (node.hasAttribute("data-on")) {
      node.removeAttribute("data-on");
    }
  }
}

function Legend({ swatch, text }: { swatch: "ref" | "hit" | "diff"; text: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden
        className={clsx(
          "inline-block h-2.5 w-3.5",
          swatch === "ref" && "bg-foreground",
          swatch === "hit" && "bg-mark",
          swatch === "diff" && "border border-dashed border-muted",
        )}
      />
      {text}
    </span>
  );
}

/**
 * Plays the transcribed notes with a simple synth, so the evidence can be heard without shipping a recording.
 * Reference on the left, query on the right. The needle and the lit notes follow the audio clock.
 */
function MelodyPlayer({
  segment,
  bpm,
  imported,
  onHearTrack,
}: {
  segment: Segment;
  bpm: number;
  imported: boolean;
  onHearTrack?: (side: "a" | "b") => void;
}) {
  const { session, toggle, stop } = usePlayback();
  const playing = session?.segmentId === segment.id ? session.voice : null;
  const melodyKey = `${segment.id}:${imported}:${segment.notesA.length}:${segment.notesB.length}:${segment.notesB[0]?.p ?? 0}:${segment.notesB.at(-1)?.t ?? 0}`;

  useEffect(() => {
    return () => stop();
  }, [melodyKey, stop]);

  function play(voice: Voice) {
    const hearB = imported
      ? segment.notesB
      : segment.notesB.map((note) => ({ ...note, p: note.p - segment.transposition }));
    toggle({
      voice,
      segmentId: segment.id,
      bpm,
      notesA: segment.notesA,
      notesB: segment.notesB,
      hearB,
    });
    if (voice === "a" || voice === "b") onHearTrack?.(voice);
  }

  const button = (voice: Voice, label: string) => (
    <button type="button" onClick={() => play(voice)} aria-pressed={playing === voice} className="btn btn-sm">
      {playing === voice ? <Pause aria-hidden className="size-3" strokeWidth={1.5} /> : <Play aria-hidden className="size-3" strokeWidth={1.5} />}
      {label}
    </button>
  );

  const announcement = playing === "a" ? "Playing reference" : playing === "b" ? "Playing query" : playing === "both" ? "Playing both" : "";

  return (
    <span className="ml-auto inline-flex flex-wrap items-center gap-1.5">
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
      {button("a", "Reference")}
      {button("b", "Query")}
      {button("both", "Both")}
    </span>
  );
}
