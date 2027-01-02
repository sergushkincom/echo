"use client";

import clsx from "clsx";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { DecisionBar } from "@/components/decision-bar";
import { PlaybackProvider, usePlayback } from "@/components/playback";
import { Folio } from "@/components/folio";
import { SegmentDetail } from "@/components/segment-detail";
import { StateBadge } from "@/components/state-badge";
import { StudioBar } from "@/components/studio-bar";
import { WaveformCompare } from "@/components/waveform-compare";
import { compareMelody, formatBeats, verdictFor } from "@/lib/align";
import { fileTitle } from "@/lib/files";
import { formatClock, formatDate, formatSpan } from "@/lib/format";
import { clearIntakePart } from "@/lib/intake";
import { STATE_HINT, STATUS_LABEL } from "@/lib/states";
import { isTypingTarget, playRequestFor, wrapIndex, type TrackSide } from "@/lib/studio";
import type { Case, MatchState, Track } from "@/lib/types";
import { useIntake } from "@/lib/use-intake";
import { clipToDuration } from "@/lib/waveform";

const STATE_WORD: Record<MatchState, string> = {
  strong: "text-mark",
  review: "text-foreground",
  low: "text-muted",
};

export function CaseReport({ data }: { data: Case }) {
  return (
    <PlaybackProvider>
      <CaseReportView key={data.id} data={data} />
    </PlaybackProvider>
  );
}

function CaseReportView({ data }: { data: Case }) {
  const [selectedId, setSelectedId] = useState(data.segments[0].id);
  const [activeTrack, setActiveTrack] = useState<TrackSide>("a");
  const { session, toggle, stop } = usePlayback();
  const selectedRef = useRef(selectedId);
  const selectSegment = (id: string) => {
    if (id !== selectedRef.current) stop();
    selectedRef.current = id;
    setSelectedId(id);
  };
  const stored = useIntake();
  const local = stored?.caseId === data.id ? stored : null;
  const queryTrack: Track = local?.audio
    ? {
        ...data.query,
        title: fileTitle(local.audio.name),
        artist: "Local file",
        durationSec: local.audio.durationSec,
        source: "Upload",
        key: "—",
        bpm: 0,
        signal: undefined,
      }
    : data.query;
  const score = local?.score ?? null;
  const matches = useMemo(() => (score ? compareMelody(data.segments, score.notes) : null), [data.segments, score]);
  /** With an imported melody the report is about that melody. Without one it is the sample case. */
  const segments = matches ? matches.map((match) => match.segment) : data.segments;
  const verdict = matches ? verdictFor(matches) : { ...data.verdict, hint: STATE_HINT[data.verdict.state] };
  const queryTitle = matches && score ? fileTitle(score.name) : queryTrack.title;
  const index = segments.findIndex((segment) => segment.id === selectedId);
  const segment = segments[index];
  const querySpan = (i: number) => (matches ? formatBeats(matches[i].beats) : formatSpan(segments[i].b));
  const matchedSec = data.segments.reduce((sum, item) => sum + (item.b[1] - item.b[0]), 0);
  const coverage = Math.round((matchedSec / data.query.durationSec) * 100);
  const strong = segments.filter((item) => item.state === "strong").length;
  const fileDuration = local?.audio?.durationSec ?? 0;
  const passagesOnFile = Boolean(local?.audio && data.segments.some((segment) => clipToDuration(segment.b, fileDuration)));
  const playing = Boolean(session);

  const playActive = (side: TrackSide) => {
    toggle(playRequestFor(segment, data.reference.bpm, side));
  };

  const togglePlay = () => {
    if (session) {
      stop();
      return;
    }
    playActive(activeTrack);
  };

  const selectTrack = (side: TrackSide) => {
    setActiveTrack(side);
    if (session && session.voice !== side) playActive(side);
  };

  const stepSegment = (step: number) => {
    const next = data.segments[wrapIndex(index, data.segments.length, step)];
    if (next) selectSegment(next.id);
  };

  const keysRef = useRef({ togglePlay, stepSegment, selectTrack });

  useEffect(() => {
    keysRef.current = { togglePlay, stepSegment, selectTrack };
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;
      const key = event.key;
      if (key === " " || event.code === "Space") {
        if (event.repeat) return;
        event.preventDefault();
        keysRef.current.togglePlay();
        return;
      }
      if (key === "ArrowLeft") {
        event.preventDefault();
        keysRef.current.stepSegment(-1);
        return;
      }
      if (key === "ArrowRight") {
        event.preventDefault();
        keysRef.current.stepSegment(1);
        return;
      }
      const side = key.length === 1 ? key.toLowerCase() : "";
      if (side === "a" || side === "b") {
        if (event.repeat) return;
        event.preventDefault();
        keysRef.current.selectTrack(side);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="report-page">
      <div className="shell py-8 sm:py-10">
        <Link href="/" className="text-sm text-muted underline-offset-4 hover:text-foreground hover:underline">
          All cases
        </Link>

        <div className="mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_17.5rem] lg:items-start lg:gap-x-12">
          <div className="min-w-0">
            <Folio n="01" titleAs="h1" title={verdict.headline}>
              <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-2">
                <StateBadge state={verdict.state} size="md" />
                <p className="max-w-[48ch] text-sm leading-relaxed text-muted">{verdict.hint}</p>
              </div>
              <p className="mt-4 max-w-[62ch] leading-relaxed">{verdict.reason}</p>
            </Folio>

            <div className="mt-14 border-t border-line pt-10">
              <Folio n="02" title="Waveforms" titleId="waveforms">
                {local?.audio ? (
                  <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-2">
                    <p className="max-w-[62ch] text-sm text-muted">
                      {matches
                        ? `The lower waveform is ${local.audio.name}, decoded in this browser. The verdict is about the melody, not this recording.`
                        : passagesOnFile
                        ? `The lower waveform is ${local.audio.name}, decoded in this browser. Amber marks the sample passages on its clock.`
                        : `The lower waveform is ${local.audio.name}, decoded in this browser. It ends before the sample passages, so that row has no amber.`}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        stop();
                        clearIntakePart(data.id, "audio");
                      }}
                      className="text-sm underline underline-offset-4"
                    >
                      Use the sample waveform
                    </button>
                  </div>
                ) : null}
                {matches && !local?.audio ? (
                  <p className="mt-3 max-w-[62ch] text-sm text-muted">
                    The lower waveform is still the sample track. The imported melody has notes and no recording.
                  </p>
                ) : null}
                <div className="mt-6">
                  <WaveformCompare
                    reference={data.reference}
                    query={queryTrack}
                    segments={segments}
                    melodyOnly={Boolean(matches)}
                    selectedId={selectedId}
                    onSelect={selectSegment}
                    queryPeaks={local?.audio?.peaks}
                    activeTrack={activeTrack}
                  />
                </div>
              </Folio>
            </div>

            <div className="mt-14 border-t border-line pt-10">
              <Folio n="03" title={segment.label} titleId="segment-title">
                <nav aria-label="Matched segments" className="mt-6">
                  <div
                    className="hidden border-b border-line pb-2 font-mono text-[12px] text-muted md:grid md:grid-cols-[1.75rem_minmax(0,1fr)_7.75rem_7.75rem_9.5rem] md:gap-x-3"
                    aria-hidden
                  >
                    <span />
                    <span>Passage</span>
                    <span>Reference</span>
                    <span>Query</span>
                    <span className="text-right">State</span>
                  </div>
                  <ul className="border-line md:border-b-0">
                    {segments.map((item, i) => {
                      const selected = item.id === selectedId;
                      return (
                        <li key={item.id} className="border-b border-line">
                          <button
                            type="button"
                            onClick={() => selectSegment(item.id)}
                            aria-current={selected ? "true" : undefined}
                            className={clsx(
                              "grid w-full grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 py-3 text-left transition-colors duration-150 ease-out hover:bg-hover md:grid-cols-[1.75rem_minmax(0,1fr)_7.75rem_7.75rem_9.5rem]",
                              selected && "bg-hover shadow-[inset_2px_0_0_var(--mark)]",
                            )}
                          >
                            <span className={clsx("font-mono text-[13px] tabular-nums", selected ? "text-mark" : "text-muted")}>
                              {String(i + 1).padStart(2, "0")}
                            </span>
                            <span className="min-w-0">
                              <span className="block text-sm">{item.label}</span>
                              <span className="mt-1 flex gap-3 font-mono text-[13px] tabular-nums text-muted md:hidden">
                                <span>{formatSpan(item.a)}</span>
                                <span>{querySpan(i)}</span>
                              </span>
                              <span className={clsx("mt-1 block text-sm md:hidden", STATE_WORD[item.state])}>
                                {item.state === "strong" ? "Strong match" : item.state === "review" ? "Needs expert review" : "Low concern"}
                              </span>
                            </span>
                            <span className="hidden font-mono text-[13px] tabular-nums text-muted md:block">{formatSpan(item.a)}</span>
                            <span className="hidden font-mono text-[13px] tabular-nums text-muted md:block">{querySpan(i)}</span>
                            <span className={clsx("hidden text-right text-sm md:block", STATE_WORD[item.state])}>
                              {item.state === "strong" ? "Strong match" : item.state === "review" ? "Needs expert review" : "Low concern"}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                <SegmentDetail
                  segment={segment}
                  index={index}
                  count={data.segments.length}
                  bpm={data.reference.bpm}
                  match={matches?.[index]}
                  queryNoteName={score?.name}
                  onHearTrack={setActiveTrack}
                />
                {local?.score ? (
                  <button
                    type="button"
                    onClick={() => {
                      stop();
                      clearIntakePart(data.id, "score");
                    }}
                    className="mt-4 text-sm underline underline-offset-4"
                  >
                    Use the sample melody
                  </button>
                ) : null}
              </Folio>
            </div>
          </div>

          <aside aria-label="Case details" tabIndex={0} className="mt-12 border-t border-line pt-8 lg:sticky lg:top-4 lg:mt-0 lg:max-h-[calc(100dvh-7.5rem)] lg:overflow-y-auto lg:border-t-0 lg:pt-1">
            <p className="type-section">{data.title}</p>
            <dl className="mt-5 border-t border-line text-sm">
              <Fact label="Opened" value={formatDate(data.createdAt)} />
              <Fact label="Updated" value={formatDate(data.updatedAt)} />
              <Fact label="Requester" value={data.requester} />
              <Fact label="Status" value={STATUS_LABEL[data.status]} />
            </dl>

            <div className="mt-8 space-y-6">
              <TrackBlock track={data.reference} side="a" active={activeTrack === "a"} />
              {matches && score ? (
                <MelodyBlock title={queryTitle} noteCount={score.noteCount} active={activeTrack === "b"} />
              ) : (
                <TrackBlock track={queryTrack} side="b" active={activeTrack === "b"} />
              )}
            </div>

            <dl className="mt-8 border-t border-line text-sm">
              <Fact label="Segments" value={String(data.segments.length)} />
              {matches ? (
                <Fact label="Compared" value="Melody, rhythm" />
              ) : (
                <Fact label={local?.audio ? "Sample matched" : "Query matched"} value={`${coverage}%`} />
              )}
              <Fact label="Strong" value={String(strong)} mark={strong > 0} />
            </dl>
          </aside>
        </div>
      </div>

      <div className="report-dock">
        <DecisionBar initial={data.status} />
        <StudioBar
          playing={playing}
          activeTrack={activeTrack}
          referenceTitle={data.reference.title}
          queryTitle={queryTitle}
          segmentIndex={index}
          segmentCount={data.segments.length}
          segmentLabel={segment.label}
          onTogglePlay={togglePlay}
          onPrevSegment={() => stepSegment(-1)}
          onNextSegment={() => stepSegment(1)}
          onSelectTrack={selectTrack}
        />
      </div>
    </div>
  );
}

function Fact({ label, value, mark = false }: { label: string; value: string; mark?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line py-2">
      <dt className="text-muted">{label}</dt>
      <dd className={clsx("text-right font-mono text-[13px] tabular-nums", mark ? "text-mark" : "text-foreground")}>{value}</dd>
    </div>
  );
}

function MelodyBlock({ title, noteCount, active }: { title: string; noteCount: number; active: boolean }) {
  return (
    <div
      className={clsx("border-l border-dashed border-line-strong pl-3", active ? "bg-hover" : "opacity-70")}
      aria-current={active ? "true" : undefined}
    >
      <p className="font-mono text-[12px] text-muted">
        B · Query
        {active ? " · Active" : ""}
      </p>
      <p className="mt-1 truncate text-[15px]" title={title}>
        {title}
      </p>
      <p className="text-sm text-muted">Imported melody</p>
      <p className="mt-2 font-mono text-[13px] tabular-nums text-muted">{noteCount} notes</p>
      <p className="mt-1 text-[13px] text-muted">Read in this browser</p>
    </div>
  );
}

function TrackBlock({ track, side, active }: { track: Track; side: "a" | "b"; active: boolean }) {
  const local = track.artist === "Local file";
  return (
    <div
      className={clsx(
        "border-l pl-3",
        side === "a" ? "border-foreground" : "border-dashed border-line-strong",
        active ? "bg-hover" : "opacity-85",
      )}
      aria-current={active ? "true" : undefined}
    >
      <p className="font-mono text-[12px] text-muted">
        {side === "a" ? "A · Reference" : "B · Query"}
        {active ? " · Active" : ""}
      </p>
      <p className="mt-1 truncate text-[15px]" title={track.title}>
        {track.title}
      </p>
      <p className="text-sm text-muted">{local ? "Local file" : `${track.artist}, ${track.year}`}</p>
      <p className="mt-2 flex flex-wrap gap-x-3 font-mono text-[13px] tabular-nums text-muted">
        <span>{local ? "Key unknown" : track.key}</span>
        <span>{local ? "Tempo unknown" : `${track.bpm} BPM`}</span>
        <span>{formatClock(track.durationSec)}</span>
      </p>
      <p className="mt-1 text-[13px] text-muted">{local ? "Read in this browser" : track.source}</p>
      {track.signal ? <p className="mt-3 border-t border-line pt-3 text-sm leading-relaxed text-muted">{track.signal}</p> : null}
    </div>
  );
}
