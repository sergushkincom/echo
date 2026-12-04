"use client";

import clsx from "clsx";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatSemitones, noteName } from "@/lib/format";
import type { Note, Segment } from "@/lib/types";

type Voice = "a" | "b" | "both";

/**
 * Melody evidence: both transcriptions on one grid.
 * With "Remove key shift" on, the query is moved back into the reference key, so matching notes sit on top of each other
 * and the differences stand out (dashed outline).
 */
export function PianoRoll({ segment, bpm }: { segment: Segment; bpm: number }) {
  const [aligned, setAligned] = useState(true);
  const shift = aligned ? -segment.transposition : 0;
  const notesB = segment.notesB.map((note) => ({ ...note, p: note.p + shift }));
  const all = [...segment.notesA, ...notesB];
  const low = Math.min(...all.map((note) => note.p)) - 1;
  const high = Math.max(...all.map((note) => note.p)) + 1;
  const beats = Math.ceil(Math.max(...all.map((note) => note.t + note.d)));
  const rows = high - low + 1;

  const VW = 640;
  const LABEL = 36;
  const rowH = Math.max(8, Math.min(16, 200 / rows));
  const VH = rows * rowH;
  const x = (beat: number) => LABEL + (beat / beats) * (VW - LABEL - 4);
  const y = (pitch: number) => (high - pitch) * rowH;

  const matchKey = (note: Note) => `${note.t}:${note.p}`;
  const aKeys = new Set(segment.notesA.map(matchKey));
  const matched = notesB.filter((note) => aKeys.has(matchKey(note))).length;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <h3 className="text-sm font-medium">Melody, note by note</h3>
        <span className="font-mono text-xs text-muted-foreground">
          {aligned ? `${matched} of ${segment.notesA.length} notes coincide` : `query at ${formatSemitones(segment.transposition)}`}
        </span>
        <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={aligned}
            onChange={(event) => setAligned(event.target.checked)}
            className="size-4 accent-[var(--foreground)]"
          />
          Remove key shift ({formatSemitones(segment.transposition)})
        </label>
      </div>
      <svg
        viewBox={`0 0 ${VW} ${VH}`}
        className="h-auto w-full rounded-md border border-border bg-background"
        role="img"
        aria-label={`Piano roll: reference notes in blue, query notes in orange. ${matched} of ${segment.notesA.length} notes coincide after removing the key shift.`}
      >
        {Array.from({ length: rows }, (_, i) => {
          const pitch = high - i;
          const black = [1, 3, 6, 8, 10].includes(pitch % 12);
          return (
            <g key={pitch}>
              <rect x={LABEL} y={i * rowH} width={VW - LABEL} height={rowH} fill={black ? "var(--muted)" : "transparent"} />
              {pitch % 12 === 0 || pitch % 12 === 7 ? (
                <text x={4} y={i * rowH + rowH * 0.75} fontSize={9} fill="var(--muted-foreground)" fontFamily="var(--font-mono)">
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
            stroke="var(--border)"
            strokeWidth={beat % 4 === 0 ? 1.2 : 0.5}
          />
        ))}
        {segment.notesA.map((note, i) => (
          <rect
            key={`a${i}`}
            x={x(note.t) + 1}
            y={y(note.p) + 1}
            width={x(note.t + note.d) - x(note.t) - 2}
            height={rowH - 2}
            rx={2}
            fill="var(--track-a)"
            opacity={0.85}
          />
        ))}
        {notesB.map((note, i) => {
          const hit = aKeys.has(matchKey(note));
          return (
            <rect
              key={`b${i}`}
              x={x(note.t) + 1.5}
              y={hit ? y(note.p) + rowH / 2 : y(note.p) + 1.5}
              width={Math.max(2, x(note.t + note.d) - x(note.t) - 3)}
              height={hit ? rowH / 2 - 1 : rowH - 3}
              rx={1.5}
              fill={hit ? "var(--track-b)" : "none"}
              stroke="var(--track-b)"
              strokeWidth={1.5}
              strokeDasharray={hit ? undefined : "3 2"}
            />
          );
        })}
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <Legend className="bg-track-a" text="Reference" />
        <Legend className="bg-track-b" text="Query, matching (lower half)" />
        <Legend className="border border-dashed border-track-b" text="Query, different" />
        <MelodyPlayer segment={segment} bpm={bpm} />
      </div>
    </div>
  );
}

function Legend({ className, text }: { className: string; text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden className={clsx("inline-block h-2.5 w-4 rounded-sm", className)} />
      {text}
    </span>
  );
}

/**
 * Plays the transcribed notes with a simple synth, so the evidence can be heard without shipping any recording.
 * Reference on the left speaker, query on the right.
 */
function MelodyPlayer({ segment, bpm }: { segment: Segment; bpm: number }) {
  const [playing, setPlaying] = useState<Voice | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => stop(), []);

  function stop() {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    ctxRef.current?.close();
    ctxRef.current = null;
    setPlaying(null);
  }

  function play(voice: Voice) {
    stop();
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    const beat = 60 / bpm;
    const start = ctx.currentTime + 0.05;
    const schedule = (notes: Note[], pan: number, type: OscillatorType) => {
      const panner = new StereoPannerNode(ctx, { pan });
      panner.connect(ctx.destination);
      for (const note of notes) {
        const osc = new OscillatorNode(ctx, { type, frequency: 440 * 2 ** ((note.p - 69) / 12) });
        const gain = new GainNode(ctx, { gain: 0 });
        const t0 = start + note.t * beat;
        const t1 = t0 + note.d * beat * 0.92;
        gain.gain.setValueAtTime(0, t0);
        gain.gain.linearRampToValueAtTime(0.18, t0 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t1);
        osc.connect(gain).connect(panner);
        osc.start(t0);
        osc.stop(t1 + 0.02);
      }
    };
    // Play the query at the reference key, so the ear compares shape, not pitch.
    const queryAligned = segment.notesB.map((note) => ({ ...note, p: note.p - segment.transposition }));
    if (voice !== "b") schedule(segment.notesA, voice === "both" ? -0.7 : 0, "triangle");
    if (voice !== "a") schedule(queryAligned, voice === "both" ? 0.7 : 0, "sine");
    const length = Math.max(...[...segment.notesA, ...segment.notesB].map((note) => note.t + note.d)) * beat;
    setPlaying(voice);
    timerRef.current = window.setTimeout(stop, (length + 0.3) * 1000);
  }

  const button = (voice: Voice, label: string) => (
    <button
      type="button"
      onClick={() => (playing === voice ? stop() : play(voice))}
      aria-pressed={playing === voice}
      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-xs text-foreground hover:bg-muted"
    >
      {playing === voice ? <Pause aria-hidden className="size-3" /> : <Play aria-hidden className="size-3" />}
      {label}
    </button>
  );

  return (
    <span className="ml-auto inline-flex flex-wrap items-center gap-1.5">
      {button("a", "Reference")}
      {button("b", "Query")}
      {button("both", "Both")}
    </span>
  );
}
