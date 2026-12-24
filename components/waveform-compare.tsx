"use client";

import { useMemo, useRef } from "react";
import { Playhead, placePlayhead } from "@/components/playhead";
import { usePlayhead } from "@/components/playback";
import { formatClock } from "@/lib/format";
import { passagePosition } from "@/lib/melody-clock";
import type { TrackSide } from "@/lib/studio";
import type { Segment, Track } from "@/lib/types";
import { WAVE_BARS, clipToDuration, waveformPeaks } from "@/lib/waveform";

const W = 1000;
const ROW = 72;
const AXIS = 18;
const GAP = 56;
const H = ROW * 2 + AXIS * 2 + GAP;
/** Stable to 0.01px so server HTML and the client match. */
function px(value: number) {
  return Math.round(value * 100) / 100;
}

type Props = {
  reference: Track;
  query: Track;
  segments: Segment[];
  selectedId: string;
  onSelect: (id: string) => void;
  /**
   * Real peaks for the query. The lower row is that file.
   * Amber on it is the sample passage, placed on the file's own clock.
   */
  queryPeaks?: number[];
  /**
   * The passages were found in an imported melody. They have beats and no place on a recording,
   * so the query row carries no amber, and the reference row marks only what matched.
   */
  melodyOnly?: boolean;
  /** Which track A/B has selected. The other row stays visible, just quieter. */
  activeTrack?: TrackSide;
};

/**
 * Two waveforms on their own clocks. Amber is a matched sample.
 * A bracket marks the passage you are reading. Ribbons are hairlines, so the offset stays measurable.
 * The SVG is decorative; the clickable areas are real buttons laid over it.
 */
export function WaveformCompare({ reference, query, segments, selectedId, onSelect, queryPeaks, melodyOnly = false, activeTrack = "a" }: Props) {
  const fromFile = Boolean(queryPeaks && queryPeaks.length > 1);
  const peaksA = useMemo(() => waveformPeaks(reference.seed, WAVE_BARS), [reference.seed]);
  const peaksB = useMemo(
    () => (queryPeaks && queryPeaks.length > 1 ? queryPeaks : waveformPeaks(query.seed, WAVE_BARS)),
    [query.seed, queryPeaks],
  );
  const querySegments = useMemo(() => {
    if (melodyOnly) return [];
    if (!fromFile) return segments;
    const placed: Segment[] = [];
    for (const segment of segments) {
      const span = clipToDuration(segment.b, query.durationSec);
      if (span) placed.push({ ...segment, b: span });
    }
    return placed;
  }, [fromFile, melodyOnly, query.durationSec, segments]);
  const markedA = useMemo(() => (melodyOnly ? segments.filter((segment) => segment.state !== "low") : segments), [melodyOnly, segments]);

  const xa = (sec: number) => (reference.durationSec > 0 ? (sec / reference.durationSec) * W : 0);
  const xb = (sec: number) => (query.durationSec > 0 ? (sec / query.durationSec) * W : 0);

  const inRange = (sec: number, side: "a" | "b", source: Segment[]) =>
    source.find((segment) => sec >= segment[side][0] && sec <= segment[side][1]);

  const ordered = [...querySegments].sort((first, second) => (first.id === selectedId ? 1 : second.id === selectedId ? -1 : 0));
  const rowB = ROW + AXIS + GAP;
  const selected = segments.find((segment) => segment.id === selectedId);
  const selectedQuery = querySegments.find((segment) => segment.id === selectedId);
  const headA = useRef<SVGGElement>(null);
  const headB = useRef<SVGGElement>(null);

  usePlayhead((clock) => {
    const on = Boolean(clock && clock.segmentId === selectedId && clock.beat >= 0 && selected);
    if (!on || !clock || !selected) {
      placePlayhead(headA.current, 0, false);
      placePlayhead(headB.current, 0, false);
      return;
    }
    placePlayhead(headA.current, xa(passagePosition(selected.a[0], selected.a[1], clock.progress)), true);
    if (selectedQuery) {
      placePlayhead(headB.current, xb(passagePosition(selectedQuery.b[0], selectedQuery.b[1], clock.progress)), true);
    } else {
      placePlayhead(headB.current, 0, false);
    }
  });
  const rowApct = 0;
  const rowBpct = (rowB / H) * 100;
  const rowPct = (ROW / H) * 100;

  return (
    <figure>
      <p className="sr-only">
        Waveform of {reference.title} above {query.title}. Amber marks a matched passage. Choose a passage from the list
        below.
        {melodyOnly
          ? " The passages come from an imported melody, so the lower waveform has no amber."
          : fromFile
          ? querySegments.length
            ? " The lower waveform is a file decoded in this browser. Amber on it marks the sample passages at those times."
            : " The lower waveform is a file decoded in this browser. It ends before the sample passages, so that row has no amber."
          : ""}
      </p>
      <TrackRowLabel track={reference} side="a" active={activeTrack === "a"} />
      <div className="relative mt-2">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-[236px] w-full" aria-hidden>
          {markedA.map((segment) => {
            const selected = segment.id === selectedId;
            return (
              <rect
                key={`wash-a-${segment.id}`}
                x={px(xa(segment.a[0]))}
                y={0}
                width={px(Math.max(xa(segment.a[1]) - xa(segment.a[0]), 1))}
                height={ROW}
                fill="var(--mark)"
                opacity={(selected ? 0.16 : 0.07) * (activeTrack === "a" ? 1 : 0.38)}
              />
            );
          })}
          {querySegments.map((segment) => {
            const selected = segment.id === selectedId;
            return (
              <rect
                key={`wash-b-${segment.id}`}
                x={px(xb(segment.b[0]))}
                y={rowB}
                width={px(Math.max(xb(segment.b[1]) - xb(segment.b[0]), 1))}
                height={ROW}
                fill="var(--mark)"
                opacity={(selected ? 0.16 : 0.07) * (activeTrack === "b" ? 1 : 0.38)}
              />
            );
          })}

          {ordered.map((segment) => {
            const selected = segment.id === selectedId;
            const [a1, a2] = segment.a.map((sec) => px(xa(sec)));
            const [b1, b2] = segment.b.map((sec) => px(xb(sec)));
            const top = ROW + AXIS;
            const bottom = rowB;
            const midY = (top + bottom) / 2;
            const midA = px((a1 + a2) / 2);
            const midB = px((b1 + b2) / 2);
            const opacity = selected ? 0.95 : 0.38;
            return (
              <g key={`link-${segment.id}`} fill="none" stroke="var(--mark)" strokeOpacity={opacity} strokeWidth={selected ? 1.5 : 1} vectorEffect="non-scaling-stroke">
                <line x1={a1} y1={top} x2={a1} y2={top + 7} />
                <line x1={a2} y1={top} x2={a2} y2={top + 7} />
                <line x1={b1} y1={bottom} x2={b1} y2={bottom - 7} />
                <line x1={b2} y1={bottom} x2={b2} y2={bottom - 7} />
                <path d={`M${midA},${top} C${midA},${midY} ${midB},${midY} ${midB},${bottom}`} />
              </g>
            );
          })}

          <AxisTicks y={ROW} duration={reference.durationSec} />
          <AxisTicks y={rowB + ROW} duration={query.durationSec} />
          <g opacity={activeTrack === "a" ? 1 : 0.38}>
            <Bars peaks={peaksA} y={0} duration={reference.durationSec} hit={(sec) => inRange(sec, "a", markedA)} selectedId={selectedId} />
          </g>
          <g opacity={activeTrack === "b" ? 1 : 0.38}>
            <Bars peaks={peaksB} y={rowB} duration={query.durationSec} hit={(sec) => inRange(sec, "b", querySegments)} selectedId={selectedId} />
          </g>

          <g opacity={activeTrack === "a" ? 1 : 0.38}>
            {segments
              .filter((segment) => segment.id === selectedId)
              .map((segment) => (
                <Bracket key={`bracket-a-${segment.id}`} x1={xa(segment.a[0])} x2={xa(segment.a[1])} y={0} h={ROW} />
              ))}
            <Playhead y1={0} y2={ROW} headRef={headA} />
          </g>
          <g opacity={activeTrack === "b" ? 1 : 0.38}>
            {querySegments
              .filter((segment) => segment.id === selectedId)
              .map((segment) => (
                <Bracket key={`bracket-b-${segment.id}`} x1={xb(segment.b[0])} x2={xb(segment.b[1])} y={rowB} h={ROW} />
              ))}
            <Playhead y1={rowB} y2={rowB + ROW} headRef={headB} />
          </g>
        </svg>

        <AxisLabels duration={reference.durationSec} top={(ROW / H) * 100} />
        <AxisLabels duration={query.durationSec} top={((rowB + ROW) / H) * 100} />

        {segments.map((segment) => (
          <SegmentHit
            key={`a-${segment.id}`}
            segment={segment}
            left={(segment.a[0] / reference.durationSec) * 100}
            width={((segment.a[1] - segment.a[0]) / reference.durationSec) * 100}
            top={rowApct}
            height={rowPct}
            onSelect={onSelect}
            side="reference"
          />
        ))}
        {querySegments.map((segment) => (
          <SegmentHit
            key={`b-${segment.id}`}
            segment={segment}
            left={(segment.b[0] / query.durationSec) * 100}
            width={((segment.b[1] - segment.b[0]) / query.durationSec) * 100}
            top={rowBpct}
            height={rowPct}
            onSelect={onSelect}
            side="query"
          />
        ))}
      </div>
      <TrackRowLabel track={query} side="b" active={activeTrack === "b"} />
      <figcaption className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[12px] text-muted">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="inline-block h-3 w-px bg-wave" /> Unmatched
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="inline-block h-3 w-px bg-mark" /> Match
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="inline-block h-2.5 w-3 border border-mark" /> Selected
        </span>
        <span>Reference above, query below. Each track keeps its own clock.</span>
        {melodyOnly ? (
          <span>The melody has no recording, so the lower waveform has no amber.</span>
        ) : fromFile ? (
          <span>
            {querySegments.length
              ? "The lower picture is your file. Amber on it marks the sample passages, on your file's clock."
              : "The lower picture is your file. It ends before the sample passages, so that row has no amber."}
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}

function Bars({
  peaks,
  y,
  duration,
  hit,
  selectedId,
}: {
  peaks: number[];
  y: number;
  duration: number;
  hit: (sec: number) => Segment | undefined;
  selectedId: string;
}) {
  const step = W / peaks.length;
  const mid = y + ROW / 2;
  return (
    <g>
      <line x1={0} x2={W} y1={mid} y2={mid} stroke="var(--rule)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      {peaks.map((peak, i) => {
        const sec = ((i + 0.5) / peaks.length) * duration;
        const segment = hit(sec);
        const h = px(Math.max(1.5, peak * (ROW - 12)));
        const x = px(i * step + step / 2);
        const selected = segment?.id === selectedId;
        const stroke = segment ? "var(--mark)" : "var(--wave)";
        const opacity = segment ? (selected ? 1 : 0.45) : 0.85;
        return <line key={i} x1={x} x2={x} y1={px(mid - h / 2)} y2={px(mid + h / 2)} stroke={stroke} strokeOpacity={opacity} strokeWidth="1.25" vectorEffect="non-scaling-stroke" />;
      })}
    </g>
  );
}

function Bracket({ x1, x2, y, h }: { x1: number; x2: number; y: number; h: number }) {
  const top = y + 1.5;
  const bot = y + h - 1.5;
  const arm = px(Math.min(8, Math.max(2, (x2 - x1) / 4)));
  const left = px(x1);
  const right = px(x2);
  return (
    <g fill="none" stroke="var(--mark)" strokeWidth="1.25" vectorEffect="non-scaling-stroke">
      <path d={`M${px(left + arm)},${top} H${left} V${bot} H${px(left + arm)}`} />
      <path d={`M${px(right - arm)},${top} H${right} V${bot} H${px(right - arm)}`} />
    </g>
  );
}

function AxisTicks({ y, duration }: { y: number; duration: number }) {
  return (
    <g stroke="var(--rule-strong)" strokeWidth="1" vectorEffect="non-scaling-stroke">
      {ticksFor(duration).map((t) => {
        const x = px((t / duration) * W);
        return <line key={t} x1={x} x2={x} y1={y} y2={y + 4} />;
      })}
    </g>
  );
}

function AxisLabels({ duration, top }: { duration: number; top: number }) {
  const ticks = ticksFor(duration);
  return (
    <div className="pointer-events-none absolute right-0 left-0 font-mono text-[10px] tabular-nums text-muted" style={{ top: `${top}%`, height: `${(AXIS / H) * 100}%` }}>
      {ticks.map((t, i) => {
        const p = (t / duration) * 100;
        const style =
          i === 0 ? { left: 0 } : i === ticks.length - 1 ? { right: 0 } : { left: `${p}%`, transform: "translateX(-50%)" };
        return (
          <span key={t} className="absolute top-0.5" style={style}>
            {formatClock(t)}
          </span>
        );
      })}
    </div>
  );
}

function ticksFor(duration: number): number[] {
  const step = duration > 120 ? 60 : duration > 45 ? 15 : 10;
  const raw = [0];
  for (let t = step; t < duration; t += step) raw.push(Math.min(t, duration));
  raw.push(duration);
  // Drop a mark that would sit on its neighbour. 0.16 of the track is about a clock label.
  const minGap = duration * 0.16;
  const ticks = [0];
  for (const t of raw.slice(1, -1)) {
    if (t - ticks[ticks.length - 1] < minGap) continue;
    if (duration - t < minGap) continue;
    ticks.push(t);
  }
  ticks.push(duration);
  return ticks;
}

function SegmentHit({
  segment,
  left,
  width,
  top,
  height,
  onSelect,
  side,
}: {
  segment: Segment;
  left: number;
  width: number;
  top: number;
  height: number;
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
      className="absolute cursor-pointer hover:bg-white/5"
      style={{ left: `${left}%`, width: `${Math.max(width, 1.2)}%`, top: `${top}%`, height: `${height}%` }}
    />
  );
}

function TrackRowLabel({ track, side, active }: { track: Track; side: "a" | "b"; active: boolean }) {
  return (
    <div
      className={
        side === "a"
          ? "flex items-baseline gap-3 border-l-2 pl-2"
          : "mt-3 flex items-baseline gap-3 border-l-2 pl-2"
      }
      style={{ borderColor: active ? "var(--ink)" : "transparent" }}
      aria-current={active ? "true" : undefined}
    >
      <span className="shrink-0 font-mono text-[12px] text-muted">{side === "a" ? "A · Reference" : "B · Query"}</span>
      {active ? <span className="shrink-0 font-mono text-[12px] text-foreground">Active</span> : null}
      <span className={active ? "truncate text-sm" : "truncate text-sm text-muted"}>{track.title}</span>
      <span className="truncate text-sm text-muted">{track.artist}</span>
    </div>
  );
}
