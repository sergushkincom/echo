import { CASES } from "./mock";
import type { Case } from "./types";

/** Same order as the cases page: open cases first, then closed. */
export function caseQueue(): Case[] {
  return [...CASES.filter((item) => item.status === "open"), ...CASES.filter((item) => item.status !== "open")];
}

export function neighborCases(id: string): { previous: Case | null; next: Case | null } {
  const queue = caseQueue();
  const index = queue.findIndex((item) => item.id === id);
  if (index < 0) return { previous: null, next: null };
  return {
    previous: queue[index - 1] ?? null,
    next: queue[index + 1] ?? null,
  };
}
