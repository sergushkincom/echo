"use client";

import { useMemo, useSyncExternalStore } from "react";
import { parseIntake, readIntakeRaw, subscribeIntake } from "./intake";
import type { Intake } from "./local-media";

export function useIntake(): Intake | null {
  const raw = useSyncExternalStore(subscribeIntake, readIntakeRaw, emptySnapshot);
  return useMemo(() => parseIntake(raw), [raw]);
}

function emptySnapshot(): string {
  return "";
}
