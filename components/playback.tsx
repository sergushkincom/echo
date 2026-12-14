"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  NOTE_HEARD,
  PREROLL_SEC,
  beatNow,
  excerptLengthBeats,
  playheadProgress,
  secondsPerBeat,
  type Voice,
} from "@/lib/melody-clock";
import type { Note } from "@/lib/types";

export type { Voice };

/** Null when nothing is playing. `beat` is negative during the short preroll. */
export type PlayheadClock = {
  voice: Voice;
  segmentId: string;
  beat: number;
  progress: number;
};

export type PlayRequest = {
  voice: Voice;
  segmentId: string;
  bpm: number;
  notesA: Note[];
  notesB: Note[];
  /** Query notes as they should be heard. An import keeps its pitches; a sample is moved into the reference key. */
  hearB: Note[];
};

type Session = { voice: Voice; segmentId: string };

type Actions = {
  toggle: (request: PlayRequest) => void;
  stop: () => void;
  subscribe: (listener: (clock: PlayheadClock | null) => void) => () => void;
};

const ActionsContext = createContext<Actions | null>(null);
const SessionContext = createContext<Session | null>(null);

function scheduleVoice(
  ctx: AudioContext,
  notes: readonly Note[],
  pan: number,
  type: OscillatorType,
  origin: number,
  beatSec: number,
) {
  const panner = new StereoPannerNode(ctx, { pan });
  panner.connect(ctx.destination);
  for (const note of notes) {
    const t0 = origin + note.t * beatSec;
    const t1 = t0 + note.d * beatSec * NOTE_HEARD;
    // A shorter attack would throw when the exponential ramp starts before it.
    if (!(t1 > t0 + 0.016)) continue;
    const osc = new OscillatorNode(ctx, { type, frequency: 440 * 2 ** ((note.p - 69) / 12) });
    const gain = new GainNode(ctx, { gain: 0 });
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(0.18, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t1);
    osc.connect(gain).connect(panner);
    osc.start(t0);
    osc.stop(t1 + 0.02);
  }
}

export function PlaybackProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const sessionRef = useRef<Session | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const listeners = useRef(new Set<(clock: PlayheadClock | null) => void>());

  const emit = useCallback((clock: PlayheadClock | null) => {
    for (const listener of listeners.current) listener(clock);
  }, []);

  const stop = useCallback(() => {
    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    const ctx = ctxRef.current;
    ctxRef.current = null;
    if (ctx && ctx.state !== "closed") void ctx.close();
    sessionRef.current = null;
    setSession(null);
    emit(null);
  }, [emit]);

  const toggle = useCallback(
    (request: PlayRequest) => {
      const current = sessionRef.current;
      const same = current?.voice === request.voice && current.segmentId === request.segmentId;
      stop();
      if (same) return;
      const notes = [...request.notesA, ...request.notesB];
      const lengthBeats = excerptLengthBeats(notes);
      if (!(request.bpm > 0) || !(lengthBeats > 0)) return;

      let ctx: AudioContext;
      try {
        ctx = new AudioContext();
      } catch {
        return;
      }
      ctxRef.current = ctx;
      void ctx.resume();

      const beatSec = secondsPerBeat(request.bpm);
      const origin = ctx.currentTime + PREROLL_SEC;
      try {
        if (request.voice !== "b") scheduleVoice(ctx, request.notesA, request.voice === "both" ? -0.7 : 0, "triangle", origin, beatSec);
        if (request.voice !== "a") scheduleVoice(ctx, request.hearB, request.voice === "both" ? 0.7 : 0, "sine", origin, beatSec);
      } catch {
        stop();
        return;
      }

      const next = { voice: request.voice, segmentId: request.segmentId };
      sessionRef.current = next;
      setSession(next);

      const loop = () => {
        if (ctxRef.current !== ctx) return;
        const beat = beatNow(ctx.currentTime, origin, request.bpm);
        if (beat >= lengthBeats) {
          stop();
          return;
        }
        emit({
          voice: request.voice,
          segmentId: request.segmentId,
          beat,
          progress: playheadProgress(beat, lengthBeats),
        });
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);

      const delay = (origin + lengthBeats * beatSec - ctx.currentTime) * 1000;
      timerRef.current = window.setTimeout(() => {
        if (ctxRef.current === ctx) stop();
      }, Math.max(0, delay));
    },
    [emit, stop],
  );

  useEffect(() => () => stop(), [stop]);

  const subscribe = useCallback((listener: (clock: PlayheadClock | null) => void) => {
    listeners.current.add(listener);
    return () => listeners.current.delete(listener);
  }, []);

  const actions = useMemo<Actions>(() => ({ toggle, stop, subscribe }), [toggle, stop, subscribe]);

  return (
    <ActionsContext.Provider value={actions}>
      <SessionContext.Provider value={session}>{children}</SessionContext.Provider>
    </ActionsContext.Provider>
  );
}

export function usePlayback(): Actions & { session: Session | null } {
  const actions = useContext(ActionsContext);
  const session = useContext(SessionContext);
  if (!actions) throw new Error("usePlayback must be used inside PlaybackProvider");
  return { ...actions, session };
}

/**
 * Paint from the audio clock without storing the position in React state.
 * A render (segment change, the align toggle) reapplies the last clock before paint,
 * so the needle does not jump back to the origin for a frame.
 */
export function usePlayhead(apply: (clock: PlayheadClock | null) => void): void {
  const actions = useContext(ActionsContext);
  const applyRef = useRef(apply);
  const last = useRef<PlayheadClock | null>(null);
  useLayoutEffect(() => {
    applyRef.current = apply;
  });
  useEffect(() => {
    if (!actions) return;
    return actions.subscribe((clock) => {
      last.current = clock;
      applyRef.current(clock);
    });
  }, [actions]);
  useLayoutEffect(() => {
    applyRef.current(last.current);
  });
  if (!actions) throw new Error("usePlayhead must be used inside PlaybackProvider");
}
