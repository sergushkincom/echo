import { WAVE_BARS } from "./waveform";
import { formatClock } from "./format";
import { AUDIO_SECOND_LIMIT, assertAudioFile } from "./files";
import type { LocalAudio } from "./local-media";
import { FileReadError } from "./read-error";

/**
 * Decode an audio file with the Web Audio API and reduce it to a waveform.
 * The decoded samples are dropped after the peaks are taken. Nothing is uploaded.
 */

function peaksFromBuffer(buffer: AudioBuffer, bars: number): number[] | null {
  const length = buffer.length;
  const channels = buffer.numberOfChannels;
  if (length < 1 || channels < 1 || bars < 1) return null;

  const data: Float32Array[] = [];
  for (let c = 0; c < channels; c++) data.push(buffer.getChannelData(c));

  const peaks = new Array<number>(bars);
  let max = 0;
  for (let i = 0; i < bars; i++) {
    const start = Math.floor((i * length) / bars);
    const end = Math.max(start + 1, Math.floor(((i + 1) * length) / bars));
    let peak = 0;
    const stride = Math.max(1, Math.floor((end - start) / 2000));
    for (let s = start; s < end; s += stride) {
      for (let c = 0; c < channels; c++) {
        const value = Math.abs(data[c][s] ?? 0);
        if (value > peak) peak = value;
      }
    }
    peaks[i] = peak;
    if (peak > max) max = peak;
  }
  if (max < 1e-5) return null;

  const out = new Array<number>(bars);
  for (let i = 0; i < bars; i++) out[i] = Math.round(Math.min(1, peaks[i] / max) * 1000) / 1000;
  return out;
}

export async function decodeAudioFile(file: File): Promise<LocalAudio> {
  assertAudioFile(file);
  const ctx = new AudioContext();
  try {
    const raw = await file.arrayBuffer();
    let audio: AudioBuffer;
    try {
      audio = await ctx.decodeAudioData(raw.slice(0));
    } catch {
      throw new FileReadError("broken", "This browser could not decode that file. It may be damaged, or a codec it does not play.");
    }
    if (!Number.isFinite(audio.duration) || audio.duration <= 0 || audio.length === 0) {
      throw new FileReadError("empty", "The file decoded to silence, so there is no waveform.");
    }
    if (audio.duration > AUDIO_SECOND_LIMIT) {
      throw new FileReadError(
        "too-large",
        `${formatClock(audio.duration)} is longer than 10 minutes. Echo draws files up to 10 minutes so the tab stays responsive.`,
      );
    }
    const peaks = peaksFromBuffer(audio, WAVE_BARS);
    if (!peaks) throw new FileReadError("empty", "The file decoded to silence, so there is no waveform.");
    return {
      name: file.name,
      size: file.size,
      durationSec: audio.duration,
      sampleRate: audio.sampleRate,
      channels: audio.numberOfChannels,
      peaks,
    };
  } finally {
    await ctx.close().catch(() => undefined);
  }
}
