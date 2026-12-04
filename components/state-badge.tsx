import { AlertTriangle, CircleCheck, Ear } from "lucide-react";
import clsx from "clsx";
import { STATE_LABEL } from "@/lib/states";
import type { MatchState } from "@/lib/types";

const TONE: Record<MatchState, string> = {
  strong: "text-mark",
  review: "text-foreground",
  low: "text-muted",
};

const ICON = { strong: AlertTriangle, review: Ear, low: CircleCheck } as const;

/** A match state is always an icon and a word. Amber is only the strong match. */
export function StateBadge({ state, size = "sm" }: { state: MatchState; size?: "sm" | "md" }) {
  const Icon = ICON[state];
  return (
    <span className={clsx("inline-flex shrink-0 items-center gap-1.5", size === "md" ? "text-base" : "text-sm", TONE[state])}>
      <Icon aria-hidden className={size === "md" ? "size-4" : "size-3.5"} strokeWidth={1.5} />
      {STATE_LABEL[state]}
    </span>
  );
}
