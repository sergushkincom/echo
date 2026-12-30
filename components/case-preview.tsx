"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { Case, Note, Segment } from "@/lib/types";

const CARD_W = 392;
const CARD_H = 188;
const GAP = 22;
const PAD = 12;

type Point = { x: number; y: number };

/**
 * Hover card for a case: a vinyl and the two melody lines of the strongest passage.
 * Matching notes are amber, the same rule as the report. The card is pointer-events
 * none so it never steals the row click.
 *
 * Cursor-follow on a list is the idea behind React Bits Flowing Menu
 * (https://reactbits.dev/components/flowing-menu, MIT + Commons Clause).
 * This is an original drawing, not a port of that component.
 */
export function CasePreview({
  item,
  pointer,
  anchor,
  row,
}: {
  item: Case | null;
  pointer: Point | null;
  anchor: DOMRect | null;
  row: DOMRect | null;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const pos = useRef<Point>({ x: 0, y: 0 });
  const target = useRef<Point>({ x: 0, y: 0 });
  const primed = useRef(false);
  const mounted = useSyncExternalStore(emptySubscribe, alwaysTrue, alwaysFalse);
  const reduced = usePrefersReducedMotion();

  const visible = Boolean(item && (pointer || anchor));

  useEffect(() => {
    if (!visible) {
      primed.current = false;
      return;
    }
    const next = placeCard(pointer, anchor, row, cardRef.current);
    target.current = next;
    if (!primed.current || reduced) {
      pos.current = next;
      primed.current = true;
      paint(cardRef.current, next);
    }
  }, [visible, pointer, anchor, row, reduced, item]);

  useEffect(() => {
    if (!visible) return;
    let frame = 0;
    const tick = () => {
      if (!reduced) {
        pos.current = {
          x: pos.current.x + (target.current.x - pos.current.x) * 0.22,
          y: pos.current.y + (target.current.y - pos.current.y) * 0.22,
        };
        paint(cardRef.current, pos.current);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [visible, reduced]);

  if (!mounted) return null;

  return createPortal(
    <div
      ref={cardRef}
      className="case-preview"
      data-on={visible ? "true" : "false"}
      aria-hidden="true"
    >
      {item ? <PreviewBody item={item} spinning={!reduced} /> : null}
    </div>,
    document.body,
  );
}

function PreviewBody({ item, spinning }: { item: Case; spinning: boolean }) {
  const segment = previewSegment(item);
  const alignedB = segment.notesB.map((note) => ({ ...note, p: note.p - segment.transposition }));
  const matchKey = (note: Note) => `${note.t}:${note.p}`;
  const aKeys = new Set(segment.notesA.map(matchKey));
  const bKeys = new Set(alignedB.map(matchKey));
  const matched = alignedB.filter((note) => aKeys.has(matchKey(note))).length;
  const all = [...segment.notesA, ...alignedB];
  const low = Math.min(...all.map((note) => note.p)) - 1;
  const high = Math.max(...all.map((note) => note.p)) + 1;
  const beats = Math.max(...all.map((note) => note.t + note.d), 1);

  return (
    <div className="case-preview-inner">
      <Vinyl seed={item.reference.seed} spinning={spinning} />
      <div className="min-w-0 flex-1 border-l border-line pl-3.5">
        <p className="truncate font-mono text-[11px] tracking-wide text-muted uppercase">{segment.label}</p>
        <p className="mt-1 truncate text-[13px] leading-snug">
          {item.reference.title}
          <span className="text-muted"> · {item.reference.artist}</span>
        </p>
        <p className="truncate text-[13px] leading-snug text-muted">
          {item.query.title} · {item.query.artist}
        </p>
        <div className="mt-2.5 space-y-1">
          <MelodyLine
            notes={segment.notesA}
            hits={bKeys}
            low={low}
            high={high}
            beats={beats}
            tone="ref"
            label="Reference"
          />
          <MelodyLine
            notes={alignedB}
            hits={aKeys}
            low={low}
            high={high}
            beats={beats}
            tone="query"
            label="Query"
          />
        </div>
        <p className="mt-2 font-mono text-[11px] tabular-nums text-muted">
          {matched} of {segment.notesA.length} notes coincide
        </p>
        {segment.transposition !== 0 ? (
          <p className="font-mono text-[11px] text-muted">Key shift removed</p>
        ) : null}
      </div>
    </div>
  );
}

function Vinyl({ seed, spinning }: { seed: number; spinning: boolean }) {
  const grooves = [];
  for (let i = 0; i < 28; i++) {
    const r = 30.5 + i * 1.55;
    const band = i === 0 || i === 9 || i === 18 || i === 27;
    grooves.push(
      <circle
        key={r}
        cx="80"
        cy="80"
        r={r}
        fill="none"
        stroke={band ? "var(--wave)" : "var(--rule-strong)"}
        strokeWidth={band ? 0.7 : 0.45}
        opacity={band ? 0.55 : 0.7}
      />,
    );
  }
  const tilt = (seed % 28) - 14;

  return (
    <svg viewBox="0 0 160 160" className="case-preview-vinyl" aria-hidden="true">
      <g className={spinning ? "vinyl-spin" : undefined} style={{ transform: spinning ? undefined : `rotate(${tilt}deg)` }}>
        <circle cx="80" cy="80" r="77" fill="#0a0b0c" />
        <circle cx="80" cy="80" r="77" fill="none" stroke="var(--rule-strong)" strokeWidth="1.1" />
        <circle cx="80" cy="80" r="74.2" fill="none" stroke="var(--wave)" strokeWidth="0.6" opacity="0.35" />
        {grooves}
        <circle cx="80" cy="80" r="27.5" fill="#1a1712" />
        <circle cx="80" cy="80" r="24.5" fill="var(--ink)" />
        <circle cx="80" cy="80" r="24.5" fill="none" stroke="var(--muted)" strokeWidth="0.6" />
        <circle cx="80" cy="80" r="18.5" fill="none" stroke="var(--muted)" strokeWidth="0.45" opacity="0.55" />
        <circle cx="80" cy="80" r="3.6" fill="#0a0b0c" />
        <circle cx="80" cy="80" r="1.35" fill="var(--ink)" />
        <path d="M34 48 A 54 54 0 0 1 62 28" fill="none" stroke="var(--ink)" strokeWidth="1.15" opacity="0.16" />
      </g>
    </svg>
  );
}

function MelodyLine({
  notes,
  hits,
  low,
  high,
  beats,
  tone,
  label,
}: {
  notes: Note[];
  hits: Set<string>;
  low: number;
  high: number;
  beats: number;
  tone: "ref" | "query";
  label: string;
}) {
  const W = 220;
  const H = 36;
  const rows = Math.max(1, high - low);
  const x = (beat: number) => 1 + (beat / beats) * (W - 2);
  const y = (pitch: number) => 3 + ((high - pitch) / rows) * (H - 6);
  const ordered = [...notes].sort((a, b) => a.t - b.t || a.p - b.p);
  const miss = tone === "ref" ? "var(--ink)" : "var(--muted)";

  return (
    <div className="grid grid-cols-[3.6rem_minmax(0,1fr)] items-center gap-2">
      <span className="font-mono text-[10px] text-muted">{label}</span>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-9 w-full" aria-hidden="true">
        <line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke="var(--rule)" strokeWidth="1" />
        {ordered.map((note, i) => {
          const hit = hits.has(`${note.t}:${note.p}`);
          const next = ordered[i + 1];
          return (
            <g key={`${note.t}-${note.p}-${i}`}>
              <line
                x1={x(note.t)}
                x2={x(note.t + note.d)}
                y1={y(note.p)}
                y2={y(note.p)}
                stroke={hit ? "var(--mark)" : miss}
                strokeWidth={hit ? 2.2 : 1.5}
                strokeLinecap="square"
              />
              {next ? (
                <line
                  x1={x(next.t)}
                  x2={x(next.t)}
                  y1={y(note.p)}
                  y2={y(next.p)}
                  stroke={hit && hits.has(`${next.t}:${next.p}`) ? "var(--mark)" : "var(--rule-strong)"}
                  strokeWidth="1"
                />
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function previewSegment(item: Case): Segment {
  const strong = item.segments.filter((segment) => segment.state === "strong");
  const pool = strong.length ? strong : item.segments;
  return pool.reduce((best, segment) => (segment.scores.melody > best.scores.melody ? segment : best));
}

function placeCard(pointer: Point | null, anchor: DOMRect | null, row: DOMRect | null, card: HTMLDivElement | null): Point {
  const width = card?.offsetWidth || CARD_W;
  const height = card?.offsetHeight || CARD_H;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  if (pointer) {
    let x = pointer.x + GAP;
    let y = pointer.y - height * 0.42;
    if (row) x = Math.max(x, row.left + Math.min(row.width * 0.46, row.width - width - 8));
    if (x + width > vw - PAD) x = pointer.x - GAP - width;
    if (y + height > vh - PAD) y = pointer.y - GAP - height;
    if (y < PAD) y = pointer.y + GAP;
    return clamp(x, y, width, height, vw, vh);
  }

  if (anchor) {
    let x = Math.min(anchor.right - width - 8, vw - PAD - width);
    let y = anchor.top;
    if (y + height > vh - PAD) y = anchor.bottom - height;
    if (x < PAD) x = PAD;
    return clamp(x, y, width, height, vw, vh);
  }

  return { x: PAD, y: PAD };
}

function clamp(x: number, y: number, width: number, height: number, vw: number, vh: number): Point {
  return {
    x: Math.max(PAD, Math.min(x, vw - PAD - width)),
    y: Math.max(PAD, Math.min(y, vh - PAD - height)),
  };
}

function paint(card: HTMLDivElement | null, point: Point) {
  if (!card) return;
  card.style.transform = `translate3d(${point.x}px, ${point.y}px, 0)`;
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribeReducedMotion, getReducedMotion, alwaysFalse);
}

function subscribeReducedMotion(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function emptySubscribe() {
  return () => {};
}

function alwaysTrue() {
  return true;
}

function alwaysFalse() {
  return false;
}

export type { Point };
