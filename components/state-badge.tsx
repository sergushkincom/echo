import { AlertTriangle, CircleCheck, Ear } from "lucide-react";
import clsx from "clsx";
import { STATE_LABEL } from "@/lib/states";
import type { MatchState } from "@/lib/types";

const STYLE: Record<MatchState, string> = {
  strong: "bg-strong-soft text-strong",
  review: "bg-review-soft text-review",
  low: "bg-low-soft text-low",
};

const ICON = { strong: AlertTriangle, review: Ear, low: CircleCheck } as const;

/** A match state is always icon + word + colour, so it never depends on colour alone. */
export function StateBadge({ state, size = "sm" }: { state: MatchState; size?: "sm" | "md" }) {
  const Icon = ICON[state];
  return (
    <span
      className={clsx(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full font-medium",
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm",
        STYLE[state],
      )}
    >
      <Icon aria-hidden className={size === "sm" ? "size-3.5" : "size-4"} />
      {STATE_LABEL[state]}
    </span>
  );
}

export const STATE_FILL: Record<MatchState, string> = {
  strong: "var(--state-strong)",
  review: "var(--state-review)",
  low: "var(--state-low)",
};
