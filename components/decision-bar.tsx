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
    <section aria-labelledby="decision" className="transport">
      <div className="shell py-4">
        <div className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3">
          <span aria-hidden className="pt-1 font-mono text-[13px] tabular-nums text-muted">
            04
          </span>
          <div>
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="min-w-0">
                <h2 id="decision" className="type-section">
                  <span className="sr-only">Section 4. </span>
                  Your decision
                </h2>
                <p className="mt-1 text-sm text-muted" aria-live="polite">
                  {status === "open"
                    ? "Echo suggests; you decide. Each step shows its effect first."
                    : `Status: ${STATUS_LABEL[status]}. Saved in this demo only, nothing was sent.`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 md:ml-auto">
                {status !== "open" ? (
                  <button type="button" onClick={() => setStatus("open")} className="btn">
                    <Undo2 aria-hidden className="size-4" strokeWidth={1.5} /> Undo
                  </button>
                ) : (
                  ACTIONS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPending(pending === item.id ? null : item.id)}
                      aria-expanded={pending === item.id}
                      aria-pressed={pending === item.id}
                      aria-controls="decision-confirm"
                      className={clsx("btn", pending === item.id && "btn-solid")}
                    >
                      <item.icon aria-hidden className="size-4" strokeWidth={1.5} /> {item.label}
                    </button>
                  ))
                )}
              </div>
            </div>

            {action && status === "open" && (
              <div id="decision-confirm" className="mt-4 grid gap-4 border-t border-line pt-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
                <div>
                  <p className="mb-3 max-w-[68ch] text-sm leading-relaxed">
                    <span className="text-muted">What happens: </span>
                    {action.effect}
                  </p>
                  <label className="block text-[13px] text-muted" htmlFor="decision-note">
                    Note for the record {action.id === "dismissed" ? "(required)" : "(optional)"}
                  </label>
                  <textarea
                    id="decision-note"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    rows={2}
                    className="field-box mt-1.5"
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
                  className="btn btn-solid"
                >
                  <Check aria-hidden className="size-4" strokeWidth={1.5} /> Confirm: {action.label.toLowerCase()}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
