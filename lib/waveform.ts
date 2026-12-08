/**
 * Deterministic mock waveform: seeded noise shaped by a song-like envelope
 * (quiet intro, verses, louder choruses, outro). Same seed, same picture, on server and client.
 */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Bars in the report waveform. A decoded file is reduced to the same count. */
export const WAVE_BARS = 180;

/** The part of a sample passage that sits inside a file. Null when it misses. */
export function clipToDuration(range: [number, number], duration: number): [number, number] | null {
  if (!(duration > 0)) return null;
  const start = Math.max(0, Math.min(range[0], duration));
  const end = Math.max(0, Math.min(range[1], duration));
  if (end - start < 0.05) return null;
  return [start, end];
}

export function waveformPeaks(seed: number, bars = WAVE_BARS): number[] {
  const rand = mulberry32(seed);
  const peaks: number[] = [];
  for (let i = 0; i < bars; i++) {
    const x = i / bars;
    const intro = Math.min(1, x / 0.08);
    const outro = Math.min(1, (1 - x) / 0.06);
    const section = 0.55 + 0.3 * Math.max(0, Math.sin(x * Math.PI * 5 + seed));
    const beat = i % 4 === 0 ? 1 : 0.82;
    const noise = 0.65 + 0.35 * rand();
    peaks.push(Math.max(0.06, Math.min(1, intro * outro * section * beat * noise * 1.25)));
  }
  return peaks;
}
