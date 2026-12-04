"use client";

import clsx from "clsx";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { useState } from "react";
import { DecisionBar } from "@/components/decision-bar";
import { SegmentDetail } from "@/components/segment-detail";
import { StateBadge, STATE_FILL } from "@/components/state-badge";
import { WaveformCompare } from "@/components/waveform-compare";
import { formatDate, formatRange, formatTime } from "@/lib/format";
import { STATE_HINT } from "@/lib/states";
import type { Case, Track } from "@/lib/types";

export function CaseReport({ data }: { data: Case }) {
  const [selectedId, setSelectedId] = useState(data.segments[0].id);
  const index = data.segments.findIndex((segment) => segment.id === selectedId);
  const segment = data.segments[index];
  const matchedSec = data.segments.reduce((sum, item) => sum + (item.b[1] - item.b[0]), 0);
  const coverage = Math.round((matchedSec / data.query.durationSec) * 100);

  return (
    <div className="animate-rise space-y-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft aria-hidden className="size-4" /> All cases
      </Link>

      <header className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <p className="mb-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {data.title} · opened {formatDate(data.createdAt)} · {data.requester}
          </p>
          <div className="mb-3 flex items-center gap-2">
            <StateBadge state={data.verdict.state} size="md" />
            <span className="text-xs text-muted-foreground">{STATE_HINT[data.verdict.state]}</span>
          </div>
          <h1 className="font-serif text-4xl leading-[1.05] sm:text-5xl">{data.verdict.headline}</h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">{data.verdict.reason}</p>
        </div>
        <div className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <TrackCard track={data.reference} side="a" />
          <TrackCard track={data.query} side="b" />
          <dl className="grid grid-cols-3 gap-3 rounded-card border border-border p-3 text-center sm:col-span-2 lg:col-span-1">
            <Stat label="segments" value={String(data.segments.length)} />
            <Stat label="of query matched" value={`${coverage}%`} />
            <Stat label="strong" value={String(data.segments.filter((item) => item.state === "strong").length)} />
          </dl>
        </div>
      </header>

      <WaveformCompare
        reference={data.reference}
        query={data.query}
        segments={data.segments}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />

      <nav aria-label="Matched segments" className="-mx-1 overflow-x-auto px-1">
        <ul className="flex gap-2" role="list">
          {data.segments.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setSelectedId(item.id)}
                aria-current={item.id === selectedId ? "true" : undefined}
                className={clsx(
                  "flex min-w-48 flex-col items-start gap-1 rounded-card border px-3 py-2 text-left transition-colors",
                  item.id === selectedId ? "border-foreground bg-surface shadow-card" : "border-border hover:bg-surface",
                )}
              >
                <span className="flex items-center gap-2 text-sm font-medium">
                  <span aria-hidden className="size-2 rounded-full" style={{ background: STATE_FILL[item.state] }} />
                  {i + 1}. {item.label}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {formatRange(item.a)} ↔ {formatRange(item.b)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <SegmentDetail key={segment.id} segment={segment} index={index} bpm={data.reference.bpm} />

      <DecisionBar initial={data.status} />
    </div>
  );
}

function TrackCard({ track, side }: { track: Track; side: "a" | "b" }) {
  return (
    <div className={clsx("rounded-card border p-3", side === "a" ? "border-track-a/30 bg-track-a-soft" : "border-track-b/30 bg-track-b-soft")}>
      <p className={clsx("mb-1 font-mono text-[11px] uppercase tracking-wider", side === "a" ? "text-track-a" : "text-track-b")}>
        {side === "a" ? "Reference" : "Query"} · {track.source}
      </p>
      <p className="font-medium">{track.title}</p>
      <p className="text-sm text-muted-foreground">
        {track.artist}, {track.year} · {track.key} · {track.bpm} BPM · {formatTime(track.durationSec)}
      </p>
      {track.signal && (
        <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <Sparkles aria-hidden className="size-3.5" /> {track.signal}
        </p>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dd className="font-mono text-xl">{value}</dd>
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
    </div>
  );
}
