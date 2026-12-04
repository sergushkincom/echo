"use client";

import clsx from "clsx";
import { useMemo } from "react";
import { STATE_FILL } from "@/components/state-badge";
import { formatTime } from "@/lib/format";
import type { Segment, Track } from "@/lib/types";
import { waveformPeaks } from "@/lib/waveform";

const W = 1000;
const ROW = 64;
const GAP = 84;
const H = ROW * 2 + GAP;
const BARS = 180;

type Props = {
  reference: Track;
  query: Track;
  segments: Segment[];
  selectedId: string;
  onSelect: (id: string) => void;
};

/**
 * Two waveforms, reference on top and query below, each on its own time scale.
 * Ribbons connect a matched range in one track to its partner in the other, so offsets in time are visible at a glance.
 * The SVG is decorative; the clickable areas are real buttons laid over it.
 */
export function WaveformCompare({ reference, query, segments, selectedId, onSelect }: Props) {
  const peaksA = useMemo(() => waveformPeaks(reference.seed, BARS), [reference.seed]);
  const peaksB = useMemo(() => waveformPeaks(query.seed, BARS), [query.seed]);

  const xa = (sec: number) => (sec / reference.durationSec) * W;
  const xb = (sec: number) => (sec / query.durationSec) * W;

  const inRange = (sec: number, side: "a" | "b") =>
    segments.find((segment) => sec >= segment[side][0] && sec <= segment[side][1]);

  const ordered = [...segments].sort((first, second) => (first.id === selectedId ? 1 : second.id === selectedId ? -1 : 0));

  return (
    <div className="rounded-card border border-border bg-surface p-4 shadow-card sm:p-5">
      <TrackRowLabel track={reference} side="a" />
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-[212px] w-full" aria-hidden>
          {/* Ribbons first, so the waveforms sit on top. */}
          {ordered.map((segment) => {
            const selected = segment.id === selectedId;
            const [a1, a2] = segment.a.map(xa);
            const [b1, b2] = segment.b.map(xb);
            const top = ROW + 2;
            const bottom = ROW + GAP - 2;
            const mid = (top + bottom) / 2;
            const d = `M${a1},${top} L${a2},${top} C${a2},${mid} ${b2},${mid} ${b2},${bottom} L${b1},${bottom} C${b1},${mid} ${a1},${mid} ${a1},${top} Z`;
            return (
              <path
                key={segment.id}
                d={d}
                fill={STATE_FILL[segment.state]}
                fillOpacity={selected ? 0.28 : 0.1}
                stroke={STATE_FILL[segment.state]}
                strokeOpacity={selected ? 0.9 : 0.3}
                strokeWidth={selected ? 1.5 : 1}
                vectorEffect="non-scaling-stroke"
                style={{ transition: "fill-opacity .2s, stroke-opacity .2s" }}
              />
            );
          })}
          <Bars peaks={peaksA} y={0} duration={reference.durationSec} color="var(--track-a)" hit={(sec) => inRange(sec, "a")} selectedId={selectedId} />
          <Bars
            peaks={peaksB}
            y={ROW + GAP}
            duration={query.durationSec}
            color="var(--track-b)"
            hit={(sec) => inRange(sec, "b")}
            selectedId={selectedId}
          />
        </svg>

        {/* Hit areas over both rows. */}
        {segments.map((segment) => (
          <SegmentHit
            key={`a-${segment.id}`}
            segment={segment}
            left={(segment.a[0] / reference.durationSec) * 100}
            width={((segment.a[1] - segment.a[0]) / reference.durationSec) * 100}
            top={0}
            selected={segment.id === selectedId}
            onSelect={onSelect}
            side="reference"
          />
        ))}
        {segments.map((segment) => (
          <SegmentHit
            key={`b-${segment.id}`}
            segment={segment}
            left={(segment.b[0] / query.durationSec) * 100}
            width={((segment.b[1] - segment.b[0]) / query.durationSec) * 100}
            top={((ROW + GAP) / H) * 100}
            selected={segment.id === selectedId}
            onSelect={onSelect}
            side="query"
          />
        ))}
      </div>
      <TrackRowLabel track={query} side="b" />
    </div>
  );
}

function Bars({
  peaks,
  y,
  duration,
  color,
  hit,
  selectedId,
}: {
  peaks: number[];
  y: number;
  duration: number;
  color: string;
  hit: (sec: number) => Segment | undefined;
  selectedId: string;
}) {
  const step = W / peaks.length;
  return (
    <g>
      {peaks.map((peak, i) => {
        const sec = ((i + 0.5) / peaks.length) * duration;
        const segment = hit(sec);
        const h = Math.max(2, peak * (ROW - 6));
        const fill = segment ? color : "var(--border-strong)";
        const opacity = segment ? (segment.id === selectedId ? 1 : 0.55) : 1;
        return <rect key={i} x={i * step + step * 0.2} y={y + (ROW - h) / 2} width={step * 0.6} height={h} rx={1} fill={fill} opacity={opacity} />;
      })}
    </g>
  );
}

function SegmentHit({
  segment,
  left,
  width,
  top,
  selected,
  onSelect,
  side,
}: {
  segment: Segment;
  left: number;
  width: number;
  top: number;
  selected: boolean;
  onSelect: (id: string) => void;
  side: "reference" | "query";
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden
      title={`${segment.label} (${side})`}
      onClick={() => onSelect(segment.id)}
      className={clsx(
        "absolute h-[30.2%] cursor-pointer rounded-sm border transition-colors",
        selected ? "border-foreground/60 bg-foreground/[0.04]" : "border-transparent hover:border-foreground/30",
      )}
      style={{ left: `${left}%`, width: `${Math.max(width, 1.2)}%`, top: `${top}%` }}
    />
  );
}

function TrackRowLabel({ track, side }: { track: Track; side: "a" | "b" }) {
  return (
    <div className={clsx("flex items-center gap-2 text-xs", side === "a" ? "mb-2" : "mt-2")}>
      <span aria-hidden className={clsx("size-2 rounded-full", side === "a" ? "bg-track-a" : "bg-track-b")} />
      <span className="font-medium text-foreground">{side === "a" ? "Reference" : "Query"}</span>
      <span className="truncate text-muted-foreground">
        {track.title} · {track.artist}
      </span>
      <span className="ml-auto font-mono text-muted-foreground">
        0:00 — {formatTime(track.durationSec)}
      </span>
    </div>
  );
}
