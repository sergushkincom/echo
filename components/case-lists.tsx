"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CasePreview, type Point } from "@/components/case-preview";
import { Folio } from "@/components/folio";
import { StateBadge } from "@/components/state-badge";
import { formatDate } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/states";
import type { Case } from "@/lib/types";

export function CaseLists({ open, closed }: { open: Case[]; closed: Case[] }) {
  const [active, setActive] = useState<Case | null>(null);
  const [pointer, setPointer] = useState<Point | null>(null);
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  const [row, setRow] = useState<DOMRect | null>(null);
  const rowEl = useRef<HTMLElement | null>(null);
  const hoverOk = useSyncExternalStore(subscribeHover, getHover, getServerHover);

  const hide = useCallback(() => {
    rowEl.current = null;
    setActive(null);
    setPointer(null);
    setAnchor(null);
    setRow(null);
  }, []);

  const remember = useCallback((el: HTMLElement) => {
    rowEl.current = el;
  }, []);

  const followingPointer = pointer !== null;

  useEffect(() => {
    if (!active) return;
    const sync = () => {
      const el = rowEl.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (followingPointer) setRow(rect);
      else setAnchor(rect);
    };
    const main = document.getElementById("main");
    main?.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      main?.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [active, followingPointer]);

  return (
    <>
      <div className="mt-14 border-t border-line pt-10">
        <CaseList n="01" title="Open" items={open} hoverOk={hoverOk} onPreview={setActive} onPointer={setPointer} onAnchor={setAnchor} onRow={setRow} onRemember={remember} onHide={hide} />
      </div>
      <div className="mt-14 border-t border-line pt-10">
        <CaseList n="02" title="Closed" items={closed} hoverOk={hoverOk} onPreview={setActive} onPointer={setPointer} onAnchor={setAnchor} onRow={setRow} onRemember={remember} onHide={hide} />
      </div>
      {hoverOk ? <CasePreview item={active} pointer={pointer} anchor={anchor} row={row} /> : null}
    </>
  );
}

function subscribeHover(onStoreChange: () => void) {
  const media = window.matchMedia("(hover: hover) and (pointer: fine)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getHover() {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

function getServerHover() {
  return false;
}

function CaseList({
  n,
  title,
  items,
  hoverOk,
  onPreview,
  onPointer,
  onAnchor,
  onRow,
  onRemember,
  onHide,
}: {
  n: string;
  title: string;
  items: Case[];
  hoverOk: boolean;
  onPreview: (item: Case | null) => void;
  onPointer: (point: Point | null) => void;
  onAnchor: (rect: DOMRect | null) => void;
  onRow: (rect: DOMRect | null) => void;
  onRemember: (el: HTMLElement) => void;
  onHide: () => void;
}) {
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
                onPointerEnter={(event) => {
                  if (!hoverOk || event.pointerType === "touch") return;
                  onRemember(event.currentTarget);
                  onPreview(item);
                  onAnchor(null);
                  onRow(event.currentTarget.getBoundingClientRect());
                  onPointer({ x: event.clientX, y: event.clientY });
                }}
                onPointerMove={(event) => {
                  if (!hoverOk || event.pointerType === "touch") return;
                  onRow(event.currentTarget.getBoundingClientRect());
                  onPointer({ x: event.clientX, y: event.clientY });
                }}
                onPointerLeave={() => {
                  if (!hoverOk) return;
                  onHide();
                }}
                onFocus={(event) => {
                  if (!hoverOk) return;
                  if (!event.currentTarget.matches(":focus-visible")) return;
                  const el = event.currentTarget;
                  onRemember(el);
                  onPreview(item);
                  onPointer(null);
                  onRow(null);
                  onAnchor(el.getBoundingClientRect());
                  requestAnimationFrame(() => onAnchor(el.getBoundingClientRect()));
                }}
                onBlur={() => {
                  if (!hoverOk) return;
                  onHide();
                }}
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
