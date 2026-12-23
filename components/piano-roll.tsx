"use client";

import clsx from "clsx";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { noteIsSounding, voiceIncludes } from "@/lib/melody-clock";
import { formatSemitones, noteName } from "@/lib/format";
import type { Note, Segment } from "@/lib/types";
import { Playhead, placePlayhead } from "@/components/playhead";
import { usePlayhead, usePlayback, type PlayheadClock, type Voice } from "@/components/playback";

/**
 * Melody evidence: both transcriptions on one grid.
 * With "Remove key shift" on, the query is moved back into the reference key, so matching notes sit on top of each other
 * and the differences stand out (dashed outline).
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
  const shift = imported ? 0 : aligned ? -segment.transposition : 0;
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
  const px = (value: number) => Math.round(value * 100) / 100;
  const x = (beat: number) => px(LABEL + (beat / beats) * (VW - LABEL - 4));
  const y = (pitch: number) => px((high - pitch) * rowH);

  const matchKey = (note: Note) => `${note.t}:${note.p}`;
  const aKeys = new Set(segment.notesA.map(matchKey));
  const matched = notesB.filter((note) => aKeys.has(matchKey(note))).length;

  const svgRef = useRef<SVGSVGElement>(null);
  const headRef = useRef<SVGGElement>(null);

  usePlayhead((clock) => {
    const playing = Boolean(clock && clock.segmentId === segment.id && clock.beat >= 0);
    placePlayhead(headRef.current, playing && clock ? x(Math.min(clock.beat, beats)) : x(0), playing);
    paintSoundingNotes(svgRef.current, playing ? clock : null);
  });

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <h3 className="type-subhead">Melody, note by note</h3>
        <span className="font-mono text-[13px] tabular-nums text-muted">
          {imported || aligned
            ? `${matched} of ${segment.notesA.length} notes coincide`
            : `query at ${formatSemitones(segment.transposition)}`}
        </span>
        {imported ? (
          <span className="ml-auto text-[13px] text-muted">Imported pitches, unmoved</span>
        ) : (
          <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-[13px] text-muted">
            <input
              type="checkbox"
              checked={aligned}
              onChange={(event) => setAligned(event.target.checked)}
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
          const pitch = high - i;
          const black = [1, 3, 6, 8, 10].includes(pitch % 12);
          return (
            <g key={pitch}>
              <rect x={LABEL} y={i * rowH} width={VW - LABEL} height={rowH} fill={black ? "var(--paper)" : "transparent"} opacity={black ? 0.55 : 1} />
              {pitch % 12 === 0 || pitch % 12 === 7 ? (
                <text x={4} y={i * rowH + rowH * 0.75} fontSize={9} fill="var(--muted)" fontFamily="var(--font-mono)">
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
        {notesB.map((note, i) => {
          const hit = aKeys.has(matchKey(note));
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
              stroke={hit ? "var(--mark)" : "var(--muted)"}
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
