"use client";

import clsx from "clsx";
import { Check, Ear, Library, Undo2, X } from "lucide-react";
import { useState } from "react";
import { STATUS_LABEL } from "@/lib/states";
import type { CaseStatus } from "@/lib/types";

type Action = Exclude<CaseStatus, "open">;

const ACTIONS: { id: Action; label: string; icon: typeof Ear; effect: string }[] = [
  {
    id: "escalated",
    label: "Send to musicologist",
    icon: Ear,
    effect: "Creates an expert review with this report, the selected segments and your note attached. The case stays open.",
  },
  {
    id: "common",
    label: "Close as common material",
    icon: Library,
    effect: "Closes the case. The matched material is marked as common, so the same pattern is ranked lower next time.",
  },
  {
    id: "dismissed",
    label: "Dismiss",
    icon: X,
    effect: "Closes the case as no meaningful match. The requester is told, with the reason you write below.",
  },
];

/**
 * The engine suggests; a person decides. Every decision shows its effect before it is confirmed
 * and can be undone. In this demo, nothing leaves the browser.
 */
export function DecisionBar({ initial }: { initial: CaseStatus }) {
  const [status, setStatus] = useState<CaseStatus>(initial);
  const [pending, setPending] = useState<Action | null>(null);
  const [note, setNote] = useState("");
  const action = ACTIONS.find((item) => item.id === pending);

  return (
    <section
      aria-labelledby="decision"
      className="glass-pop z-20 p-4 sm:p-5 md:sticky md:bottom-4"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="min-w-0">
          <h2 id="decision" className="text-sm font-medium">
            Your decision
          </h2>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {status === "open"
              ? "Echo suggests; you decide. Each step shows its effect first."
              : `Status: ${STATUS_LABEL[status]}. Saved in this demo only, nothing was sent.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 md:ml-auto">
          {status !== "open" ? (
            <button
              type="button"
              onClick={() => setStatus("open")}
              className="inline-flex items-center gap-1.5 glass-control rounded-control px-3 py-1.5 text-sm"
            >
              <Undo2 aria-hidden className="size-4" /> Undo
            </button>
          ) : (
            ACTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPending(pending === item.id ? null : item.id)}
                aria-expanded={pending === item.id}
                aria-controls="decision-confirm"
                className={clsx(
                  "inline-flex items-center gap-1.5 rounded-control px-3 py-1.5 text-sm",
                  pending === item.id ? "glass-primary" : "glass-control",
                )}
              >
                <item.icon aria-hidden className="size-4" /> {item.label}
              </button>
            ))
          )}
        </div>
      </div>

      {action && status === "open" && (
        <div id="decision-confirm" className="mt-4 grid gap-3 border-t border-border pt-4 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="mb-2 text-sm">
              <span className="font-medium">What happens: </span>
              {action.effect}
            </p>
            <label className="block text-xs text-muted-foreground" htmlFor="decision-note">
              Note for the record {action.id === "dismissed" ? "(required)" : "(optional)"}
            </label>
            <textarea
              id="decision-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={2}
              className="glass-field mt-1 w-full resize-y px-3 py-2 text-sm"
              placeholder="e.g. Hook matches 10 of 11 notes; ask for the session files."
            />
          </div>
          <button
            type="button"
            disabled={action.id === "dismissed" && !note.trim()}
            onClick={() => {
              setStatus(action.id);
              setPending(null);
            }}
            className="inline-flex items-center justify-center gap-1.5 glass-primary rounded-control px-4 py-2 text-sm font-medium"
          >
            <Check aria-hidden className="size-4" /> Confirm: {action.label.toLowerCase()}
          </button>
        </div>
      )}
    </section>
  );
}
