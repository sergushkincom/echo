import { PianoRoll } from "@/components/piano-roll";
import { StateBadge } from "@/components/state-badge";
import { formatSemitones, formatSpan, formatTempo } from "@/lib/format";
import { excerptNotes } from "@/lib/notes";
import { DIMENSIONS } from "@/lib/states";
import type { TrackSide } from "@/lib/studio";
import type { Note, Segment } from "@/lib/types";

export function SegmentDetail({
  segment,
  index,
  count,
  bpm,
  queryNotes,
  queryNoteName,
  onHearTrack,
}: {
  segment: Segment;
  index: number;
  count: number;
  bpm: number;
  queryNotes?: Note[] | null;
  queryNoteName?: string | null;
  onHearTrack?: (side: TrackSide) => void;
}) {
  const excerpt = queryNotes?.length ? excerptNotes(queryNotes) : null;
  const imported = Boolean(excerpt?.notes.length);
  const roll = imported && excerpt ? { ...segment, notesB: excerpt.notes } : segment;
  return (
    <article aria-labelledby="segment-title" className="mt-8 border-t border-line pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <StateBadge state={segment.state} />
        <p className="font-mono text-[13px] tabular-nums text-muted">
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </p>
      </div>

      <dl className="mt-5 grid gap-px border border-line bg-line sm:grid-cols-4">
        <Fact label="Reference" value={formatSpan(segment.a)} />
        <Fact label="Query" value={formatSpan(segment.b)} />
        <Fact label="Key" value={formatSemitones(segment.transposition)} />
        <Fact label="Tempo" value={formatTempo(segment.tempoRatio)} />
      </dl>

      <p className="mt-5 max-w-[62ch] leading-relaxed">
        <span className="text-muted">Why: </span>
        {segment.reason}
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(15rem,0.8fr)] lg:gap-0">
        <div className="lg:pr-8">
          {imported && queryNoteName ? (
            <p className="mb-4 max-w-[62ch] text-sm text-muted">
              Query melody from {queryNoteName}, read in this browser.
              {excerpt?.trimmed ? " The roll shows the first 16 beats." : " The roll shows the whole excerpt."} The reference
              melody is the sample.
            </p>
          ) : null}
          <PianoRoll segment={roll} bpm={bpm} imported={imported} onHearTrack={onHearTrack} />
        </div>
        <section aria-labelledby="dims" className="lg:border-l lg:border-line lg:pl-8">
          <h3 id="dims" className="type-subhead">
            Where it matches
          </h3>
          <ul className="mt-4 space-y-4">
            {DIMENSIONS.map((dimension) => {
              const value = segment.scores[dimension.id];
              const matched = value >= 0.65;
              return (
                <li key={dimension.id}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span title={dimension.hint}>{dimension.label}</span>
                    <span className="font-mono text-[13px] tabular-nums text-muted">{level(value)}</span>
                  </div>
                  <div
                    className="mt-1.5 h-[3px] bg-line"
                    role="meter"
                    aria-label={dimension.label}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(value * 100)}
                    aria-valuetext={level(value)}
                  >
                    <div className={matched ? "h-full bg-mark" : "h-full bg-foreground"} style={{ width: `${value * 100}%` }} />
                  </div>
                  <p className="mt-1.5 text-[13px] leading-snug text-muted">{dimension.hint}</p>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="mt-8 grid gap-8 border-t border-line pt-6 md:grid-cols-2 md:gap-0">
        <section aria-labelledby="prior" className="md:pr-8">
          <h3 id="prior" className="type-subhead">
            Prior art
          </h3>
          <p className="mt-3 text-sm leading-relaxed">
            <span className="font-mono text-base tabular-nums">{segment.priorArt.count.toLocaleString("en")}</span>{" "}
            <span className="text-muted">earlier works with this material</span>
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{segment.priorArt.note}</p>
          {segment.priorArt.examples.length > 0 && (
            <ul className="mt-3 border-t border-line">
              {segment.priorArt.examples.map((example) => (
                <li key={example} className="border-b border-line py-1.5 text-sm">
                  {example}
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="evidence" className="md:border-l md:border-line md:pl-8">
          <h3 id="evidence" className="type-subhead">
            Evidence
          </h3>
          <ol className="mt-3">
            {segment.evidence.map((item, i) => (
              <li key={i} className="grid grid-cols-[6.75rem_minmax(0,1fr)] gap-3 border-b border-line py-2 text-sm">
                <span className="font-mono text-[12px] text-muted">{item.kind}</span>
                <span className="leading-relaxed">{item.text}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </article>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-background px-3 py-2.5">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="mt-1 font-mono text-[13px] tabular-nums">{value}</dd>
    </div>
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
