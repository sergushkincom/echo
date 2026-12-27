import type { Metadata } from "next";
import Link from "next/link";
import { Folio } from "@/components/folio";
import { StateBadge } from "@/components/state-badge";
import { formatDate } from "@/lib/format";
import { CASES } from "@/lib/mock";
import { caseQueue } from "@/lib/queue";
import { STATUS_LABEL } from "@/lib/states";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

export default function CasesPage() {
  const queue = caseQueue();
  const open = queue.filter((item) => item.status === "open");
  const closed = queue.filter((item) => item.status !== "open");

  return (
    <div className="shell py-10 sm:py-14">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.5fr)_18rem]">
        <div>
          <h1 className="type-display">Is it the same song?</h1>
          <p className="type-section mt-3 text-muted">Show the notes, then decide.</p>
        </div>
        <div>
          <p className="max-w-[34ch] text-sm leading-relaxed text-muted">
            Echo compares a work from the catalogue with a new track, finds the matching passages and explains each one. It
            never decides on its own: a person escalates, closes or dismisses the case.
          </p>
          <Link href="/new" className="btn btn-solid mt-5">
            New comparison
          </Link>
        </div>
      </div>

      <div className="mt-14 border-t border-line pt-10">
        <CaseList n="01" title="Open" items={open} />
      </div>
      <div className="mt-14 border-t border-line pt-10">
        <CaseList n="02" title="Closed" items={closed} />
      </div>
    </div>
  );
}

function CaseList({ n, title, items }: { n: string; title: string; items: typeof CASES }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby={`list-${title}`}>
      <Folio
        n={n}
        titleId={`list-${title}`}
        title={
          <>
            {title}
            <span className="ml-3 font-mono text-[13px] font-normal tracking-normal text-muted tabular-nums">{items.length}</span>
          </>
        }
      />
      <ul className="mt-6 border-t border-line">
        {items.map((item, index) => {
          const strong = item.segments.filter((segment) => segment.state === "strong").length;
          return (
            <li key={item.id}>
              <Link
                href={`/cases/${item.id}`}
                className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-x-3 border-b border-line py-4 transition-colors duration-150 ease-out hover:bg-hover sm:grid-cols-[1.75rem_minmax(0,1fr)_7.5rem_6.75rem]"
              >
                <span className="pt-0.5 font-mono text-[13px] tabular-nums text-muted">{String(index + 1).padStart(2, "0")}</span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <StateBadge state={item.verdict.state} />
                    {item.query.signal ? <span className="font-mono text-[12px] text-muted">Signal</span> : null}
                    {item.status !== "open" ? <span className="text-sm text-muted">{STATUS_LABEL[item.status]}</span> : null}
                  </span>
                  <span className="mt-1.5 block text-[15px] leading-snug">{item.verdict.headline}</span>
                  <span className="mt-1.5 block text-sm text-muted">
                    {item.reference.title}, {item.reference.artist}
                  </span>
                  <span className="block text-sm text-muted">
                    against {item.query.title}, {item.query.artist}
                  </span>
                  <span className="mt-1 block text-[13px] text-muted">{item.requester}</span>
                  <span className="mt-2 flex gap-4 font-mono text-[13px] tabular-nums text-muted sm:hidden">
                    <span>
                      {item.segments.length} segments{strong > 0 ? `, ${strong} strong` : ""}
                    </span>
                    <span>{formatDate(item.updatedAt)}</span>
                  </span>
                </span>
                <span className="hidden pt-0.5 text-right font-mono text-[13px] tabular-nums leading-5 sm:block">
                  <span className="block text-foreground">{item.segments.length} segments</span>
                  {strong > 0 ? <span className="mt-1 block text-mark">{strong} strong</span> : null}
                </span>
                <span className="hidden pt-0.5 text-right font-mono text-[13px] tabular-nums whitespace-nowrap text-muted sm:block">
                  {formatDate(item.updatedAt)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
