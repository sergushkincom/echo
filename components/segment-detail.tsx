import { AudioLines, FileText, History, Music2, Quote, Tags } from "lucide-react";
import { PianoRoll } from "@/components/piano-roll";
import { StateBadge } from "@/components/state-badge";
import { formatRange, formatSemitones, formatTempo } from "@/lib/format";
import { DIMENSIONS } from "@/lib/states";
import type { Evidence, Segment } from "@/lib/types";

const EVIDENCE_ICON: Record<Evidence["kind"], typeof FileText> = {
  transcription: Music2,
  alignment: AudioLines,
  lyrics: Quote,
  audio: AudioLines,
  metadata: Tags,
};

export function SegmentDetail({ segment, index, bpm }: { segment: Segment; index: number; bpm: number }) {
  return (
    <article key={segment.id} className="glass-card" aria-labelledby="segment-title">
      <header className="flex flex-col gap-3 border-b border-border p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-muted-foreground">Segment {index + 1}</span>
          <StateBadge state={segment.state} />
        </div>
        <h2 id="segment-title" className="text-2xl font-semibold tracking-tight">
          {segment.label}
        </h2>
        <dl className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs text-muted-foreground">
          <div className="flex gap-1.5">
            <dt className="text-track-a">Reference</dt>
            <dd>{formatRange(segment.a)}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-track-b">Query</dt>
            <dd>{formatRange(segment.b)}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt>Key</dt>
            <dd>{formatSemitones(segment.transposition)}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt>Tempo</dt>
            <dd>{formatTempo(segment.tempoRatio)}</dd>
          </div>
        </dl>
        <p className="max-w-2xl text-sm">
          <span className="font-medium">Why: </span>
          {segment.reason}
        </p>
      </header>

      <div className="grid gap-6 p-4 sm:p-5 lg:grid-cols-[1.6fr_1fr]">
        <PianoRoll segment={segment} bpm={bpm} />

        <section aria-labelledby="dims">
          <h3 id="dims" className="mb-3 text-sm font-medium">
            Where it matches
          </h3>
          <ul className="space-y-3">
            {DIMENSIONS.map((dimension) => {
              const value = segment.scores[dimension.id];
              return (
                <li key={dimension.id}>
                  <div className="mb-1 flex items-baseline justify-between text-sm">
                    <span title={dimension.hint}>{dimension.label}</span>
                    <span className="font-mono text-xs text-muted-foreground">{level(value)}</span>
                  </div>
                  <div
                    className="glass-well h-2 overflow-hidden rounded-full"
                    role="meter"
                    aria-label={dimension.label}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(value * 100)}
                    aria-valuetext={level(value)}
                  >
                    <div className="h-full rounded-full bg-foreground/85 shadow-[inset_0_1px_0_var(--mark-rim)]" style={{ width: `${value * 100}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{dimension.hint}</p>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="grid gap-6 border-t border-border p-4 sm:p-5 md:grid-cols-2">
        <section aria-labelledby="prior">
          <h3 id="prior" className="mb-2 flex items-center gap-2 text-sm font-medium">
            <History aria-hidden className="size-4 text-muted-foreground" /> Prior art
          </h3>
          <p className="mb-2 text-sm">
            <span className="font-mono text-2xl font-medium">{segment.priorArt.count.toLocaleString("en")}</span>{" "}
            <span className="text-muted-foreground">earlier works with this material</span>
          </p>
          <p className="text-sm text-muted-foreground">{segment.priorArt.note}</p>
          {segment.priorArt.examples.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {segment.priorArt.examples.map((example) => (
                <li key={example} className="glass-control rounded-full px-2 py-0.5 text-xs">
                  {example}
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="evidence">
          <h3 id="evidence" className="mb-2 flex items-center gap-2 text-sm font-medium">
            <FileText aria-hidden className="size-4 text-muted-foreground" /> Evidence
          </h3>
          <ol className="space-y-2">
            {segment.evidence.map((item, i) => {
              const Icon = EVIDENCE_ICON[item.kind];
              return (
                <li key={i} className="flex gap-2.5 text-sm">
                  <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <span>
                    <span className="mr-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{item.kind}</span>
                    {item.text}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </article>
  );
}

/** Words first, number second: "high" is easier to argue about than "0.71". */
function level(value: number): string {
  const pct = Math.round(value * 100);
  if (value >= 0.85) return `very high · ${pct}`;
  if (value >= 0.65) return `high · ${pct}`;
  if (value >= 0.4) return `partial · ${pct}`;
  if (value > 0) return `low · ${pct}`;
  return "none";
}
