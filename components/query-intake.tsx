"use client";

import clsx from "clsx";
import { FileAudio, Upload } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { WaveformStrip } from "@/components/waveform-strip";
import { formatBytes, sniff, type FileKind } from "@/lib/files";
import { formatClock, noteName } from "@/lib/format";
import type { LocalAudio, LocalScore } from "@/lib/local-media";
import { excerptNotes } from "@/lib/notes";
import type { FileFault } from "@/lib/read-error";

export type AudioStatus =
  | { kind: "empty" }
  | { kind: "decoding"; name: string }
  | { kind: "ready"; audio: LocalAudio; draw: boolean }
  | { kind: "demo"; name: string; size: number }
  | { kind: "error"; fault: FileFault; message: string; name: string };

export type ScoreStatus =
  | { kind: "empty" }
  | { kind: "reading"; name: string }
  | { kind: "ready"; score: LocalScore }
  | { kind: "error"; fault: FileFault; message: string; name: string };

const FAULT_LABEL: Record<FileFault, string> = {
  "too-large": "Too large",
  unsupported: "Unsupported",
  broken: "Unreadable",
  empty: "Empty",
};

function channelWord(channels: number): string {
  if (channels === 1) return "mono";
  if (channels === 2) return "stereo";
  return `${channels} channels`;
}

function rateWord(sampleRate: number): string {
  const khz = sampleRate / 1000;
  const text = Math.abs(khz - Math.round(khz)) < 0.05 ? String(Math.round(khz)) : khz.toFixed(1);
  return `decoded ${text} kHz`;
}

function scoreWord(format: LocalScore["format"]): string {
  return format === "midi" ? "MIDI" : "MusicXML";
}

function isScore(kind: FileKind): boolean {
  return kind === "midi" || kind === "musicxml" || kind === "mxl";
}

export function QueryIntake({
  audio,
  score,
  demoPreview,
  onAudioFile,
  onScoreFile,
  onAudioClear,
  onScoreClear,
  onDemo,
}: {
  audio: AudioStatus;
  score: ScoreStatus;
  demoPreview: { peaks: number[]; durationSec: number } | null;
  onAudioFile: (file: File) => void;
  onScoreFile: (file: File) => void;
  onAudioClear: () => void;
  onScoreClear: () => void;
  onDemo: () => void;
}) {
  const audioRef = useRef<HTMLInputElement>(null);
  const scoreRef = useRef<HTMLInputElement>(null);
  const [audioDrag, setAudioDrag] = useState(false);
  const [scoreDrag, setScoreDrag] = useState(false);

  function route(file: File, prefer: "audio" | "score") {
    const kind = sniff(file);
    if (prefer === "audio" && isScore(kind)) {
      onScoreFile(file);
      return;
    }
    if (prefer === "score" && kind === "audio") {
      onAudioFile(file);
      return;
    }
    if (prefer === "audio") onAudioFile(file);
    else onScoreFile(file);
  }

  function take(list: FileList | null | undefined, prefer: "audio" | "score") {
    if (!list?.length) return;
    for (const file of list) route(file, prefer);
  }

  function openPicker(input: HTMLInputElement | null) {
    if (!input) return;
    input.value = "";
    input.click();
  }

  return (
    <div>
      <p id="audio-hint" className="mt-3 max-w-[46ch] text-sm text-muted">
        WAV, MP3 or FLAC, up to 48 MB and 10 minutes. Decoded in this browser. Nothing is uploaded.
      </p>
      <DropWell
        label="Track to check"
        dragging={audioDrag}
        setDragging={setAudioDrag}
        busy={audio.kind === "decoding"}
        onFiles={(files) => take(files, "audio")}
        className="mt-5"
      >
        <p className="sr-only" aria-live="polite">
          {audio.kind === "decoding" ? `Decoding ${audio.name}` : ""}
          {audio.kind === "ready" ? `Decoded ${audio.audio.name}, ${formatClock(audio.audio.durationSec)}` : ""}
          {audio.kind === "demo" ? "Sample file selected. The report keeps the fictional waveform." : ""}
        </p>
        {audio.kind === "ready" ? (
          <div className="bg-field px-4 py-4">
            <WaveformStrip
              peaks={audio.audio.peaks}
              durationSec={audio.audio.durationSec}
              draw={audio.draw}
              marker="file"
              label={`Waveform of ${audio.audio.name}, ${formatClock(audio.audio.durationSec)}, ${channelWord(audio.audio.channels)}`}
            />
            <div className="mt-3 flex items-baseline justify-between gap-3">
              <p className="min-w-0 truncate text-sm" title={audio.audio.name}>
                {audio.audio.name}
              </p>
              <button type="button" onClick={onAudioClear} className="shrink-0 text-sm underline underline-offset-4">
                Remove
              </button>
            </div>
            <p className="mt-1 font-mono text-[12px] tabular-nums text-muted">
              {rateWord(audio.audio.sampleRate)} · {channelWord(audio.audio.channels)} · {formatClock(audio.audio.durationSec)} ·{" "}
              {formatBytes(audio.audio.size)}
            </p>
            <button type="button" onClick={() => openPicker(audioRef.current)} className="btn mt-3">
              Choose another file
            </button>
          </div>
        ) : audio.kind === "demo" ? (
          <div className="bg-field px-4 py-4">
            {demoPreview ? (
              <WaveformStrip
                peaks={demoPreview.peaks}
                durationSec={demoPreview.durationSec}
                marker="sample"
                label="Sample waveform"
              />
            ) : (
              <FileAudio aria-hidden className="size-6 text-muted" strokeWidth={1.5} />
            )}
            <p className="mt-3 text-sm">{audio.name}</p>
            <p className="mt-1 font-mono text-[12px] tabular-nums text-muted">{formatBytes(audio.size)} · sample</p>
            <p className="mt-2 max-w-[42ch] text-sm text-muted">Sample file. The report keeps the fictional waveform.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => openPicker(audioRef.current)} className="btn">
                Choose a real file
              </button>
              <button type="button" onClick={onAudioClear} className="btn">
                Remove
              </button>
            </div>
          </div>
        ) : audio.kind === "decoding" ? (
          <div className="flex min-h-52 flex-col justify-center gap-3 px-6 py-8">
            <p className="font-mono text-[12px] text-muted">Decoding</p>
            <p className="truncate text-sm">{audio.name}</p>
            <span className="step-fill" />
            <p className="text-sm text-muted">Reading the file in this browser.</p>
          </div>
        ) : audio.kind === "error" ? (
          <div className="flex min-h-52 flex-col items-start justify-center gap-2 px-6 py-8">
            <p className="font-mono text-[12px] text-muted">{FAULT_LABEL[audio.fault]}</p>
            <p role="alert" className="max-w-[42ch] text-sm">
              {audio.message}
            </p>
            <p className="max-w-full truncate text-[13px] text-muted">{audio.name}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={() => openPicker(audioRef.current)} className="btn">
                Choose another file
              </button>
              <button type="button" onClick={onDemo} className="btn">
                Use a demo file
              </button>
            </div>
          </div>
        ) : (
          <div className="flex min-h-52 flex-col items-center justify-center gap-3 px-6 py-8 text-center">
            <Upload aria-hidden className="size-6 text-muted" strokeWidth={1.5} />
            <p className="text-sm">Drop an audio file here</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" onClick={() => openPicker(audioRef.current)} className="btn" aria-describedby="audio-hint">
                Choose file
              </button>
              <button type="button" onClick={onDemo} className="btn">
                Use a demo file
              </button>
            </div>
          </div>
        )}
        <input
          ref={audioRef}
          type="file"
          accept="audio/*,.wav,.mp3,.flac,.ogg,.m4a"
          aria-label="Audio file"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            take(event.target.files, "audio");
            event.target.value = "";
          }}
        />
      </DropWell>

      <div className="mt-8 border-t border-line pt-6">
        <h3 id="score-title" className="type-subhead">
          Transcription
        </h3>
        <p id="score-hint" className="mt-2 max-w-[46ch] text-sm text-muted">
          Optional. A MIDI or MusicXML excerpt becomes the query melody on the report. It stays in this browser, up to 2 MB.
        </p>
        <DropWell
          label="Transcription"
          dragging={scoreDrag}
          setDragging={setScoreDrag}
          busy={score.kind === "reading"}
          onFiles={(files) => take(files, "score")}
          className="mt-4"
        >
          <p className="sr-only" aria-live="polite">
            {score.kind === "reading" ? `Reading ${score.name}` : ""}
            {score.kind === "ready" ? `Imported ${score.score.name}, ${score.score.noteCount} notes` : ""}
          </p>
          {score.kind === "ready" ? (
            <ScoreReady score={score.score} onClear={onScoreClear} onReplace={() => openPicker(scoreRef.current)} />
          ) : score.kind === "reading" ? (
            <div className="flex min-h-28 flex-col justify-center gap-3 px-4 py-4">
              <p className="font-mono text-[12px] text-muted">Reading</p>
              <p className="truncate text-sm">{score.name}</p>
              <span className="step-fill" />
            </div>
          ) : score.kind === "error" ? (
            <div className="flex min-h-28 flex-col items-start justify-center gap-2 px-4 py-4">
              <p className="font-mono text-[12px] text-muted">{FAULT_LABEL[score.fault]}</p>
              <p role="alert" className="max-w-[42ch] text-sm">
                {score.message}
              </p>
              <button type="button" onClick={() => openPicker(scoreRef.current)} className="btn mt-1">
                Choose another file
              </button>
            </div>
          ) : (
            <div className="flex min-h-28 flex-col items-start justify-center gap-3 px-4 py-4">
              <p className="text-sm">Drop a .mid or .musicxml file</p>
              <button type="button" onClick={() => openPicker(scoreRef.current)} className="btn" aria-describedby="score-hint">
                Import transcription
              </button>
            </div>
          )}
          <input
            ref={scoreRef}
            type="file"
            accept=".mid,.midi,.xml,.musicxml,audio/midi"
            aria-label="Transcription file"
            className="sr-only"
            tabIndex={-1}
            onChange={(event) => {
              take(event.target.files, "score");
              event.target.value = "";
            }}
          />
        </DropWell>
      </div>
    </div>
  );
}

function ScoreReady({ score, onClear, onReplace }: { score: LocalScore; onClear: () => void; onReplace: () => void }) {
  const excerpt = excerptNotes(score.notes);
  const names = excerpt.notes.slice(0, 10).map((note) => noteName(note.p));
  return (
    <div className="px-4 py-4">
      <p className="font-mono text-[12px] text-muted">{scoreWord(score.format)}</p>
      <div className="mt-2 flex items-baseline justify-between gap-3">
        <p className="min-w-0 truncate text-sm" title={score.name}>
          {score.name}
        </p>
        <button type="button" onClick={onClear} className="shrink-0 text-sm underline underline-offset-4">
          Remove
        </button>
      </div>
      <p className="mt-1 font-mono text-[13px] tabular-nums text-muted">
        {score.noteCount === score.notes.length ? `${score.noteCount} notes` : `First ${score.notes.length} of ${score.noteCount} notes`}
      </p>
      {names.length ? <p className="mt-2 font-mono text-[13px] tracking-wide">{names.join(" ")}{excerpt.notes.length > names.length ? " …" : ""}</p> : null}
      <p className="mt-2 max-w-[42ch] text-sm text-muted">
        {excerpt.trimmed ? "The report draws the first 16 beats." : "The report draws the whole excerpt."} The reference melody stays the sample.
      </p>
      <button type="button" onClick={onReplace} className="btn mt-3">
        Choose another file
      </button>
    </div>
  );
}

function DropWell({
  label,
  dragging,
  setDragging,
  busy,
  onFiles,
  className,
  children,
}: {
  label: string;
  dragging: boolean;
  setDragging: (value: boolean) => void;
  busy: boolean;
  onFiles: (files: FileList) => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      aria-busy={busy}
      onDragEnter={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
        setDragging(true);
      }}
      onDragLeave={(event) => {
        const next = event.relatedTarget;
        if (next instanceof Node && event.currentTarget.contains(next)) return;
        setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (event.dataTransfer.files.length) onFiles(event.dataTransfer.files);
      }}
      className={clsx("border", dragging ? "border-foreground bg-field" : "border-line", className)}
    >
      {children}
    </div>
  );
}
