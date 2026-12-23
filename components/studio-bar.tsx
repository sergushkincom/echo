"use client";

import { Pause, Play } from "lucide-react";
import type { TrackSide } from "@/lib/studio";

type Props = {
  playing: boolean;
  activeTrack: TrackSide;
  referenceTitle: string;
  queryTitle: string;
  segmentIndex: number;
  segmentCount: number;
  segmentLabel: string;
  onTogglePlay: () => void;
  onPrevSegment: () => void;
  onNextSegment: () => void;
  onSelectTrack: (side: TrackSide) => void;
};

/**
 * Compact transport for the report. Keys and clicks do the same work:
 * Space plays, arrows change passage, A/B pick the track you are hearing.
 */
export function StudioBar({
  playing,
  activeTrack,
  referenceTitle,
  queryTitle,
  segmentIndex,
  segmentCount,
  segmentLabel,
  onTogglePlay,
  onPrevSegment,
  onNextSegment,
  onSelectTrack,
}: Props) {
  const activeTitle = activeTrack === "a" ? referenceTitle : queryTitle;
  const activeName = activeTrack === "a" ? "Reference" : "Query";

  return (
    <section aria-label="Studio shortcuts" className="studio-bar">
      <div className="shell flex flex-wrap items-center gap-x-3 gap-y-2 py-2">
        <p className="sr-only" aria-live="polite">
          {playing ? `Playing ${activeName.toLowerCase()}` : "Paused"}. Active track {activeTrack.toUpperCase()}, {activeTitle}.
          Passage {segmentIndex + 1} of {segmentCount}, {segmentLabel}.
        </p>

        <button type="button" onClick={onTogglePlay} aria-pressed={playing} className="btn btn-sm">
          {playing ? <Pause aria-hidden className="size-3" strokeWidth={1.5} /> : <Play aria-hidden className="size-3" strokeWidth={1.5} />}
          {playing ? "Pause" : "Play"}
          <kbd className="studio-key">Space</kbd>
        </button>

        <div className="flex items-center gap-1.5">
          <button type="button" onClick={onPrevSegment} className="btn btn-sm" aria-label="Previous passage">
            <kbd className="studio-key">←</kbd>
          </button>
          <button type="button" onClick={onNextSegment} className="btn btn-sm" aria-label="Next passage">
            <kbd className="studio-key">→</kbd>
          </button>
          <span className="font-mono text-[12px] tabular-nums text-muted">
            {String(segmentIndex + 1).padStart(2, "0")} / {String(segmentCount).padStart(2, "0")}
          </span>
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label="Active track">
          <button
            type="button"
            onClick={() => onSelectTrack("a")}
            aria-pressed={activeTrack === "a"}
            className="btn btn-sm"
          >
            <kbd className="studio-key">A</kbd>
            Reference
          </button>
          <button
            type="button"
            onClick={() => onSelectTrack("b")}
            aria-pressed={activeTrack === "b"}
            className="btn btn-sm"
          >
            <kbd className="studio-key">B</kbd>
            Query
          </button>
        </div>

        <p className="ml-auto min-w-0 truncate font-mono text-[12px] text-muted">
          <span className="text-foreground">Active {activeTrack.toUpperCase()}</span>
          <span className="hidden sm:inline" aria-hidden>
            {" "}
            · {activeTitle}
          </span>
        </p>
      </div>
    </section>
  );
}
