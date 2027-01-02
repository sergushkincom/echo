"use client";

import clsx from "clsx";
import Link from "next/link";
import { Check, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Folio } from "@/components/folio";
import { QueryIntake, type AudioStatus, type ScoreStatus } from "@/components/query-intake";
import { decodeAudioFile } from "@/lib/audio-decode";
import { assertAudioFile, assertScoreFile, faultOf } from "@/lib/files";
import { formatClock } from "@/lib/format";
import { readIntake, reassignIntake, writeIntake } from "@/lib/intake";
import type { LocalAudio, LocalScore } from "@/lib/local-media";
import { CASES } from "@/lib/mock";
import { readScoreFile } from "@/lib/score-file";
import { useIntake } from "@/lib/use-intake";
import { waveformPeaks } from "@/lib/waveform";

const CATALOGUE = CASES.map((item) => item.reference);

const STAGES = [
  { id: "fingerprint", label: "Fingerprint both tracks", hint: "Exact and near-exact audio matches" },
  { id: "stems", label: "Separate vocals and instruments", hint: "So the melody can be read on its own" },
  { id: "transcribe", label: "Transcribe melody and chords", hint: "Notes, rhythm and harmony per bar" },
  { id: "align", label: "Align and score segments", hint: "Key and tempo removed before comparing" },
  { id: "prior", label: "Check prior art", hint: "How common is the matched material?" },
];

const DEMO_FILE = { name: "demo_query.wav", size: 31_457_280 };

function caseIdForTrack(trackId: string | null): string {
  if (!trackId) return "";
  return CASES.find((item) => item.reference.id === trackId)?.id ?? "";
}

function trackIdForCase(caseId: string): string | null {
  if (!caseId) return null;
  return CASES.find((item) => item.id === caseId)?.reference.id ?? null;
}

function shownAudio(local: AudioStatus | null, file: LocalAudio | null): AudioStatus {
  switch (local?.kind) {
    case "decoding":
    case "error":
    case "demo":
    case "empty":
      return local;
    case "ready":
      return file ? { kind: "ready", audio: file, draw: local.draw } : { kind: "empty" };
    default:
      return file ? { kind: "ready", audio: file, draw: false } : { kind: "empty" };
  }
}

function shownScore(local: ScoreStatus | null, file: LocalScore | null): ScoreStatus {
  switch (local?.kind) {
    case "reading":
    case "error":
    case "empty":
      return local;
    case "ready":
      return file ? { kind: "ready", score: file } : { kind: "empty" };
    default:
      return file ? { kind: "ready", score: file } : { kind: "empty" };
  }
}

export default function NewComparisonPage() {
  const stored = useIntake();
  const [query, setQuery] = useState("");
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [picked, setPicked] = useState(false);
  const [audioLocal, setAudioLocal] = useState<AudioStatus | null>(null);
  const [scoreLocal, setScoreLocal] = useState<ScoreStatus | null>(null);
  const [stage, setStage] = useState(-1);
  const audioToken = useRef(0);
  const scoreToken = useRef(0);

  const selectedTrackId = picked ? referenceId : (referenceId ?? trackIdForCase(stored?.caseId ?? ""));
  const selectedRef = useRef("");
  useEffect(() => {
    selectedRef.current = caseIdForTrack(selectedTrackId);
  }, [selectedTrackId]);

  const audio = shownAudio(audioLocal, stored?.audio ?? null);
  const score = shownScore(scoreLocal, stored?.score ?? null);

  const results = CATALOGUE.filter((track) =>
    `${track.title} ${track.artist}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const busy = audio.kind === "decoding" || score.kind === "reading";
  const hasTrack = audio.kind === "ready" || audio.kind === "demo" || score.kind === "ready";
  const ready = Boolean(selectedTrackId && hasTrack && !busy);
  const done = stage >= STAGES.length;
  const resultCase = CASES.find((item) => item.reference.id === selectedTrackId) ?? CASES[0];
  const demoPreview = useMemo(() => {
    const item = CASES.find((entry) => entry.reference.id === selectedTrackId);
    if (!item) return null;
    return { peaks: waveformPeaks(item.query.seed), durationSec: item.query.durationSec };
  }, [selectedTrackId]);

  useEffect(() => {
    if (stage < 0 || done) return;
    const timer = window.setTimeout(() => setStage((value) => value + 1), 650);
    return () => window.clearTimeout(timer);
  }, [stage, done]);

  function pickReference(id: string) {
    setPicked(true);
    setReferenceId(id);
    const caseId = caseIdForTrack(id);
    if (caseId) reassignIntake(caseId);
  }

  function remember(next: { audio?: LocalAudio | null; score?: LocalScore | null }) {
    const prev = readIntake();
    const caseId = selectedRef.current || prev?.caseId || "";
    const audioValue = next.audio !== undefined ? next.audio : (prev?.audio ?? null);
    const scoreValue = next.score !== undefined ? next.score : (prev?.score ?? null);
    writeIntake(audioValue || scoreValue ? { caseId, audio: audioValue, score: scoreValue } : null);
  }

  async function takeAudio(file: File) {
    const token = ++audioToken.current;
    try {
      assertAudioFile(file);
    } catch (error) {
      if (token !== audioToken.current) return;
      const fault = faultOf(error);
      setAudioLocal({ kind: "error", fault: fault.fault, message: fault.message, name: file.name });
      remember({ audio: null });
      return;
    }
    if (token !== audioToken.current) return;
    setAudioLocal({ kind: "decoding", name: file.name });
    try {
      const decoded = await decodeAudioFile(file);
      if (token !== audioToken.current) return;
      remember({ audio: decoded });
      setAudioLocal({ kind: "ready", audio: decoded, draw: true });
    } catch (error) {
      if (token !== audioToken.current) return;
      const fault = faultOf(error);
      setAudioLocal({ kind: "error", fault: fault.fault, message: fault.message, name: file.name });
      remember({ audio: null });
    }
  }

  async function takeScore(file: File) {
    const token = ++scoreToken.current;
    try {
      assertScoreFile(file);
    } catch (error) {
      if (token !== scoreToken.current) return;
      const fault = faultOf(error);
      setScoreLocal({ kind: "error", fault: fault.fault, message: fault.message, name: file.name });
      remember({ score: null });
      return;
    }
    if (token !== scoreToken.current) return;
    setScoreLocal({ kind: "reading", name: file.name });
    await new Promise((resolve) => window.setTimeout(resolve, 40));
    if (token !== scoreToken.current) return;
    try {
      const imported = await readScoreFile(file);
      if (token !== scoreToken.current) return;
      remember({ score: imported });
      setScoreLocal({ kind: "ready", score: imported });
    } catch (error) {
      if (token !== scoreToken.current) return;
      const fault = faultOf(error);
      setScoreLocal({ kind: "error", fault: fault.fault, message: fault.message, name: file.name });
      remember({ score: null });
    }
  }

  function useDemo() {
    audioToken.current += 1;
    setAudioLocal({ kind: "demo", name: DEMO_FILE.name, size: DEMO_FILE.size });
    remember({ audio: null });
  }

  function clearAudio() {
    audioToken.current += 1;
    setAudioLocal({ kind: "empty" });
    remember({ audio: null });
  }

  function clearScore() {
    scoreToken.current += 1;
    setScoreLocal({ kind: "empty" });
    remember({ score: null });
  }

  return (
    <div className="shell py-10 sm:py-14">
      <h1 className="type-display">Compare two tracks</h1>
      <p className="mt-4 max-w-[62ch] text-sm leading-relaxed text-muted">
        Pick the registered work and add a track. An audio file is decoded in this browser and drawn as its waveform. A MIDI
        or MusicXML excerpt is compared with the melody of the work you pick, and the report is about your notes. With audio
        alone, the verdict is still the sample. Nothing is uploaded.
      </p>

      <div className="mt-12 grid gap-12 border-t border-line pt-10 lg:grid-cols-2 lg:gap-0">
        <section aria-labelledby="ref-title" className="lg:pr-10">
          <Folio n="01" title="Reference work" titleId="ref-title">
            <p className="mt-3 max-w-[46ch] text-sm text-muted">From the catalogue. Demo catalogue, fictional works.</p>
            <label className="relative mt-5 block">
              <span className="sr-only">Search the catalogue</span>
              <Search aria-hidden className="pointer-events-none absolute top-1/2 left-0 size-4 -translate-y-1/2 text-muted" strokeWidth={1.5} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Title or artist"
                className="field pl-6"
              />
            </label>
            <ul className="mt-2" aria-label="Catalogue results">
              {results.map((track) => {
                const selected = selectedTrackId === track.id;
                return (
                  <li key={track.id} className="border-b border-line">
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => pickReference(track.id)}
                      className={clsx(
                        "flex w-full items-center gap-3 py-2.5 text-left text-sm transition-colors duration-150 ease-out hover:bg-hover",
                        selected && "shadow-[inset_2px_0_0_var(--ink)]",
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{track.title}</span>
                        <span className="block truncate text-[13px] text-muted">
                          {track.artist}, {track.year}
                        </span>
                      </span>
                      <span className="font-mono text-[13px] tabular-nums text-muted">{formatClock(track.durationSec)}</span>
                      {selected ? <Check aria-hidden className="size-4" strokeWidth={1.5} /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p role="status" className={clsx("text-sm text-muted", !results.length && "py-3")}>
              {!results.length && `No work matches “${query}”.`}
            </p>
          </Folio>
        </section>

        <section aria-labelledby="query-title" className="border-t border-line pt-10 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
          <Folio n="02" title="Track to check" titleId="query-title">
            <QueryIntake
              audio={audio}
              score={score}
              demoPreview={demoPreview}
              onAudioFile={takeAudio}
              onScoreFile={takeScore}
              onAudioClear={clearAudio}
              onScoreClear={clearScore}
              onDemo={useDemo}
            />
          </Folio>
        </section>
      </div>

      <section aria-labelledby="run-title" className="mt-12 border-t border-line pt-10">
        <Folio n="03" title="Analyse" titleId="run-title">
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {stage < 0 ? (
              <button type="button" disabled={!ready} onClick={() => setStage(0)} className="btn btn-solid">
                Start analysis
              </button>
            ) : done ? (
              <Link
                href={`/cases/${resultCase.id}`}
                className="btn btn-solid"
                onClick={() => {
                  if (selectedRef.current) reassignIntake(selectedRef.current);
                }}
              >
                Open the report
              </Link>
            ) : null}
            <p className="max-w-[48ch] text-sm text-muted">{hint(selectedTrackId, audio, score, busy)}</p>
          </div>
          {stage >= 0 && (
            <ol className="mt-6 border-t border-line" aria-live="polite">
              {STAGES.map((item, i) => {
                const state = i < stage ? "done" : i === stage ? "running" : "waiting";
                return (
                  <li
                    key={item.id}
                    aria-current={state === "running" ? "step" : undefined}
                    className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 border-b border-line py-3"
                  >
                    <span className="font-mono text-[13px] tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="flex items-baseline justify-between gap-3">
                        <span className={state === "waiting" ? "text-muted" : "text-foreground"}>{item.label}</span>
                        <span className="font-mono text-[12px] text-muted">
                          {state === "done" ? (
                            <span className="inline-flex items-center gap-1 text-foreground">
                              <Check aria-hidden className="size-3.5" strokeWidth={1.5} /> Done
                            </span>
                          ) : state === "running" ? (
                            "Running"
                          ) : (
                            "Waiting"
                          )}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-[13px] text-muted">{item.hint}</span>
                      {state === "running" ? <span className="step-fill mt-2 block" /> : null}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </Folio>
      </section>
    </div>
  );
}

function hint(selectedTrackId: string | null, audio: AudioStatus, score: ScoreStatus, busy: boolean): string {
  if (busy) return "Reading the file in this browser.";
  if (!selectedTrackId) return "Pick a reference work and add a track.";
  if (audio.kind === "error") return "Choose another file, or use the sample file.";
  if (audio.kind === "ready" && score.kind === "ready") {
    return "Waveform and transcription are ready. The report compares the transcription. The steps here are a rehearsal.";
  }
  if (audio.kind === "ready") {
    return "Waveform ready. The steps are a rehearsal, and the verdict is the sample for this work.";
  }
  if (score.kind === "ready") {
    return "Transcription ready. The report compares its melody and rhythm. The steps here are a rehearsal.";
  }
  if (audio.kind === "demo") return "Sample file. The report keeps the fictional waveform.";
  return "Add a track or a transcription.";
}
