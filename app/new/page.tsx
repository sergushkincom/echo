"use client";

import clsx from "clsx";
import Link from "next/link";
import { Check, FileAudio, Search, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Folio } from "@/components/folio";
import { formatClock } from "@/lib/format";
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
  const ready = Boolean(referenceId && file);
  const done = stage >= STAGES.length;

  useEffect(() => {
    if (stage < 0 || done) return;
    const timer = window.setTimeout(() => setStage((value) => value + 1), 650);
    return () => window.clearTimeout(timer);
  }, [stage, done]);

  const resultCase = CASES.find((item) => item.reference.id === referenceId) ?? CASES[0];

  return (
    <div className="shell py-10 sm:py-14">
      <h1 className="type-display">Compare two tracks</h1>
      <p className="mt-4 max-w-[62ch] text-sm leading-relaxed text-muted">
        Pick the registered work, add the track you want to check. In this demo the analysis is simulated: nothing is uploaded,
        and you get the sample report for the work you picked.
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
          <ul className="mt-2" role="listbox" aria-label="Catalogue results">
            {results.map((track) => {
              const selected = referenceId === track.id;
              return (
                <li key={track.id} className="border-b border-line">
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => setReferenceId(track.id)}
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
            {!results.length && <li className="px-0 py-3 text-sm text-muted">No work matches “{query}”.</li>}
          </ul>
          </Folio>
        </section>

        <section aria-labelledby="query-title" className="border-t border-line pt-10 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
          <Folio n="02" title="Track to check" titleId="query-title">
          <p className="mt-3 text-sm text-muted">WAV, MP3 or FLAC. Stays in your browser in this demo.</p>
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
              "mt-5 flex min-h-52 flex-col items-center justify-center gap-3 border px-6 py-8 text-center",
              dragging ? "border-foreground bg-field" : "border-line",
            )}
          >
            {file ? (
              <>
                <FileAudio aria-hidden className="size-6 text-muted" strokeWidth={1.5} />
                <p className="text-sm">{file.name}</p>
                <p className="font-mono text-[13px] tabular-nums text-muted">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                <button type="button" onClick={() => setFile(null)} className="text-sm underline underline-offset-4">
                  Choose another file
                </button>
              </>
            ) : (
              <>
                <Upload aria-hidden className="size-6 text-muted" strokeWidth={1.5} />
                <p className="text-sm">Drop an audio file here</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button type="button" onClick={() => inputRef.current?.click()} className="btn">
                    Choose file
                  </button>
                  <button
                    type="button"
                    onClick={() => setFile({ name: "demo_query.wav", size: 31_457_280 })}
                    className="btn"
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
            <Link href={`/cases/${resultCase.id}`} className="btn btn-solid">
              Open the report
            </Link>
          ) : null}
          <p className="max-w-[48ch] text-sm text-muted">
            {ready ? "Five steps, about a minute for a real track. Simulated here." : "Pick a reference work and add a track first."}
          </p>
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
