"use client";

import clsx from "clsx";
import Link from "next/link";
import { ArrowRight, Check, FileAudio, Loader2, Search, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatTime } from "@/lib/format";
import { CASES } from "@/lib/mock";

const CATALOGUE = CASES.map((item) => item.reference);

const STAGES = [
  { id: "fingerprint", label: "Fingerprint both tracks", hint: "Exact and near-exact audio matches" },
  { id: "stems", label: "Separate vocals and instruments", hint: "So the melody can be read on its own" },
  { id: "transcribe", label: "Transcribe melody and chords", hint: "Notes, rhythm and harmony per bar" },
  { id: "align", label: "Align and score segments", hint: "Key and tempo removed before comparing" },
  { id: "prior", label: "Check prior art", hint: "How common is the matched material?" },
];

export default function NewComparisonPage() {
  const [query, setQuery] = useState("");
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
  const [stage, setStage] = useState(-1);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = CATALOGUE.filter((track) =>
    `${track.title} ${track.artist}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const reference = CATALOGUE.find((track) => track.id === referenceId);
  const ready = Boolean(reference && file);
  const done = stage >= STAGES.length;

  useEffect(() => {
    if (stage < 0 || done) return;
    const timer = window.setTimeout(() => setStage((value) => value + 1), 650);
    return () => window.clearTimeout(timer);
  }, [stage, done]);

  const resultCase = CASES.find((item) => item.reference.id === referenceId) ?? CASES[0];

  return (
    <div className="animate-rise">
      <p className="mb-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">New comparison</p>
      <h1 className="mb-2 font-serif text-4xl sm:text-5xl">Compare two tracks</h1>
      <p className="mb-8 max-w-xl text-sm text-muted-foreground">
        Pick the registered work, add the track you want to check. In this demo the analysis is simulated: nothing is uploaded,
        and you get the sample report for the work you picked.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <section aria-labelledby="ref-title" className="rounded-card border border-border bg-surface p-4 shadow-card sm:p-5">
          <h2 id="ref-title" className="mb-1 flex items-center gap-2 font-medium">
            <span aria-hidden className="size-2 rounded-full bg-track-a" /> 1. Reference work
          </h2>
          <p className="mb-3 text-xs text-muted-foreground">From the catalogue (demo catalogue, fictional works).</p>
          <label className="relative block">
            <span className="sr-only">Search the catalogue</span>
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Title or artist"
              className="w-full rounded-md border border-border bg-background py-2 pl-9 pr-3 text-sm"
            />
          </label>
          <ul className="mt-3 space-y-1" role="listbox" aria-label="Catalogue results">
            {results.map((track) => (
              <li key={track.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={referenceId === track.id}
                  onClick={() => setReferenceId(track.id)}
                  className={clsx(
                    "flex w-full items-center gap-3 rounded-md border px-3 py-2 text-left text-sm",
                    referenceId === track.id ? "border-track-a bg-track-a-soft" : "border-transparent hover:bg-muted",
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{track.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {track.artist}, {track.year} · {track.key}
                    </span>
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">{formatTime(track.durationSec)}</span>
                  {referenceId === track.id && <Check aria-hidden className="size-4 text-track-a" />}
                </button>
              </li>
            ))}
            {!results.length && <li className="px-3 py-2 text-sm text-muted-foreground">No work matches “{query}”.</li>}
          </ul>
        </section>

        <section aria-labelledby="query-title" className="rounded-card border border-border bg-surface p-4 shadow-card sm:p-5">
          <h2 id="query-title" className="mb-1 flex items-center gap-2 font-medium">
            <span aria-hidden className="size-2 rounded-full bg-track-b" /> 2. Track to check
          </h2>
          <p className="mb-3 text-xs text-muted-foreground">WAV, MP3 or FLAC. Stays in your browser in this demo.</p>
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              const dropped = event.dataTransfer.files[0];
              if (dropped) setFile({ name: dropped.name, size: dropped.size });
            }}
            className={clsx(
              "flex min-h-44 flex-col items-center justify-center gap-3 rounded-md border-2 border-dashed p-6 text-center",
              dragging ? "border-track-b bg-track-b-soft" : "border-border",
            )}
          >
            {file ? (
              <>
                <FileAudio aria-hidden className="size-8 text-track-b" />
                <p className="text-sm font-medium">{file.name}</p>
                <p className="font-mono text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                <button type="button" onClick={() => setFile(null)} className="text-xs underline underline-offset-2">
                  Choose another file
                </button>
              </>
            ) : (
              <>
                <Upload aria-hidden className="size-7 text-muted-foreground" />
                <p className="text-sm">Drop an audio file here</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="rounded-full border border-border px-3 py-1.5 text-sm hover:bg-muted"
                  >
                    Choose file
                  </button>
                  <button
                    type="button"
                    onClick={() => setFile({ name: "demo_query.wav", size: 31_457_280 })}
                    className="rounded-full px-3 py-1.5 text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground"
                  >
                    Use a demo file
                  </button>
                </div>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="audio/*"
              className="sr-only"
              tabIndex={-1}
              onChange={(event) => {
                const picked = event.target.files?.[0];
                if (picked) setFile({ name: picked.name, size: picked.size });
              }}
            />
          </div>
        </section>
      </div>

      <section aria-labelledby="run-title" className="mt-4 rounded-card border border-border bg-surface p-4 shadow-card sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 id="run-title" className="font-medium">
              3. Analyse
            </h2>
            <p className="text-xs text-muted-foreground">
              {ready ? "Five steps, about a minute for a real track. Simulated here." : "Pick a reference work and add a track first."}
            </p>
          </div>
          {stage < 0 ? (
            <button
              type="button"
              disabled={!ready}
              onClick={() => setStage(0)}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-40 sm:ml-auto"
            >
              Start analysis <ArrowRight aria-hidden className="size-4" />
            </button>
          ) : done ? (
            <Link
              href={`/cases/${resultCase.id}`}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground sm:ml-auto"
            >
              Open the report <ArrowRight aria-hidden className="size-4" />
            </Link>
          ) : null}
        </div>
        {stage >= 0 && (
          <ol className="mt-4 grid gap-2 sm:grid-cols-5" aria-live="polite">
            {STAGES.map((item, i) => {
              const state = i < stage ? "done" : i === stage ? "running" : "waiting";
              return (
                <li
                  key={item.id}
                  className={clsx(
                    "rounded-md border p-3 text-sm transition-colors",
                    state === "done" ? "border-border bg-muted" : state === "running" ? "border-foreground" : "border-border opacity-60",
                  )}
                >
                  <span className="mb-1 flex items-center gap-1.5 font-medium">
                    {state === "done" ? (
                      <Check aria-hidden className="size-4 text-low" />
                    ) : state === "running" ? (
                      <Loader2 aria-hidden className="size-4 animate-spin" />
                    ) : (
                      <span className="font-mono text-xs text-muted-foreground">{i + 1}</span>
                    )}
                    {item.label}
                  </span>
                  <span className="text-xs text-muted-foreground">{item.hint}</span>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
