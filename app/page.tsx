import Link from "next/link";
import { ArrowRight, Plus, Sparkles } from "lucide-react";
import { StateBadge } from "@/components/state-badge";
import { formatDate } from "@/lib/format";
import { CASES } from "@/lib/mock";
import { STATUS_LABEL } from "@/lib/states";

export default function CasesPage() {
  const open = CASES.filter((item) => item.status === "open");
  const closed = CASES.filter((item) => item.status !== "open");

  return (
    <div className="animate-rise">
      <section className="mb-10 grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-end">
        <div>
          <p className="mb-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">Similarity cases</p>
          <h1 className="font-serif text-4xl leading-[1.05] sm:text-5xl">
            Is it the same song? <br className="hidden sm:block" />
            <span className="text-muted-foreground">Show the notes, then decide.</span>
          </h1>
        </div>
        <div className="flex flex-col gap-3 md:items-end">
          <p className="max-w-sm text-sm text-muted-foreground md:text-right">
            Symphony compares a work from the catalogue with a new track, finds the matching passages and explains each one. It
            never decides on its own: a person escalates, closes or dismisses the case.
          </p>
          <Link
            href="/new"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            <Plus aria-hidden className="size-4" /> New comparison
          </Link>
        </div>
      </section>

      <CaseList title="Open" count={open.length} items={open} />
      <CaseList title="Closed" count={closed.length} items={closed} />
    </div>
  );
}

function CaseList({ title, count, items }: { title: string; count: number; items: typeof CASES }) {
  if (!items.length) return null;
  return (
    <section className="mb-10" aria-labelledby={`list-${title}`}>
      <h2 id={`list-${title}`} className="mb-3 flex items-baseline gap-2 text-sm font-medium">
        {title} <span className="font-mono text-xs text-muted-foreground">{count}</span>
      </h2>
      <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface shadow-card">
        {items.map((item) => {
          const strong = item.segments.filter((segment) => segment.state === "strong").length;
          return (
            <li key={item.id}>
              <Link
                href={`/cases/${item.id}`}
                className="group grid gap-3 px-4 py-4 hover:bg-muted/60 sm:grid-cols-[1fr_auto] sm:items-center sm:px-5"
              >
                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <StateBadge state={item.verdict.state} />
                    {item.query.signal && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
                        <Sparkles aria-hidden className="size-3" /> Provenance signal
                      </span>
                    )}
                    {item.status !== "open" && (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{STATUS_LABEL[item.status]}</span>
                    )}
                  </div>
                  <p className="truncate font-medium">{item.verdict.headline}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                    <TrackChip color="a" text={`${item.reference.title} · ${item.reference.artist}, ${item.reference.year}`} />
                    <span aria-hidden>↔</span>
                    <TrackChip color="b" text={`${item.query.title} · ${item.query.artist}`} />
                  </p>
                </div>
                <div className="flex items-center gap-6 text-sm text-muted-foreground sm:justify-end">
                  <span>
                    <span className="font-mono text-foreground">{item.segments.length}</span> segments
                    {strong > 0 && <span className="text-strong"> · {strong} strong</span>}
                  </span>
                  <span className="hidden md:inline">{item.requester}</span>
                  <span className="font-mono text-xs">{formatDate(item.updatedAt)}</span>
                  <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function TrackChip({ color, text }: { color: "a" | "b"; text: string }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <span aria-hidden className={color === "a" ? "size-2 rounded-full bg-track-a" : "size-2 rounded-full bg-track-b"} />
      <span className="truncate">{text}</span>
    </span>
  );
}
