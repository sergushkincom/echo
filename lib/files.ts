import { FileReadError, type FileFault } from "./read-error";

export const AUDIO_BYTE_LIMIT = 48 * 1024 * 1024;
export const AUDIO_SECOND_LIMIT = 10 * 60;
export const SCORE_BYTE_LIMIT = 2 * 1024 * 1024;

const AUDIO_EXT = new Set(["wav", "wave", "mp3", "flac", "ogg", "oga", "m4a", "aac", "webm", "mp4"]);
const MIDI_EXT = new Set(["mid", "midi"]);
const XML_EXT = new Set(["xml", "musicxml"]);

export type FileKind = "audio" | "midi" | "musicxml" | "mxl" | "unknown";

type NamedFile = { name: string; type: string; size: number };

export function extensionOf(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? name;
  const dot = base.lastIndexOf(".");
  if (dot <= 0) return "";
  return base.slice(dot + 1).toLowerCase();
}

/** Title for a track row: the file name without its extension. */
export function fileTitle(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? name;
  const dot = base.lastIndexOf(".");
  if (dot <= 0) return base;
  return base.slice(0, dot);
}

export function formatBytes(size: number): string {
  if (!Number.isFinite(size) || size <= 0) return "0 B";
  if (size < 1024) return `${Math.round(size)} B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function sniff(file: { name: string; type: string }): FileKind {
  const ext = extensionOf(file.name);
  const type = file.type.toLowerCase();
  if (MIDI_EXT.has(ext) || type === "audio/midi" || type === "audio/mid" || type === "audio/x-midi") return "midi";
  if (ext === "mxl" || type === "application/vnd.recordare.musicxml") return "mxl";
  if (type === "application/vnd.recordare.musicxml+xml" || XML_EXT.has(ext)) return "musicxml";
  if (AUDIO_EXT.has(ext) || (type.startsWith("audio/") && type !== "audio/midi")) return "audio";
  return "unknown";
}

export function assertAudioFile(file: NamedFile): void {
  if (file.size > AUDIO_BYTE_LIMIT) {
    throw new FileReadError(
      "too-large",
      `${formatBytes(file.size)} is above the 48 MB limit, so the file stays unread.`,
    );
  }
  const kind = sniff(file);
  if (kind === "midi" || kind === "musicxml" || kind === "mxl") {
    throw new FileReadError("unsupported", "This is a transcription. Import it below.");
  }
  if (kind !== "audio") {
    throw new FileReadError("unsupported", "Echo decodes WAV, MP3 or FLAC in this browser. This file is another format.");
  }
  if (file.size === 0) {
    throw new FileReadError("broken", "The file is empty.");
  }
}

export function assertScoreFile(file: NamedFile): void {
  if (file.size > SCORE_BYTE_LIMIT) {
    throw new FileReadError(
      "too-large",
      `${formatBytes(file.size)} is above the 2 MB limit for a transcription. An excerpt is enough.`,
    );
  }
  const kind = sniff(file);
  if (kind === "mxl") {
    throw new FileReadError("unsupported", "Echo reads uncompressed MusicXML (.xml or .musicxml). This file is compressed .mxl.");
  }
  if (kind === "audio") {
    throw new FileReadError("unsupported", "This is audio. Drop it on the track above to draw its waveform.");
  }
  if (kind !== "midi" && kind !== "musicxml") {
    throw new FileReadError("unsupported", "A transcription is a .mid file or an uncompressed MusicXML file.");
  }
  if (file.size === 0) {
    throw new FileReadError("broken", "The file is empty.");
  }
}

export function faultOf(error: unknown): { fault: FileFault; message: string } {
  if (error instanceof FileReadError) return { fault: error.fault, message: error.message };
  return { fault: "broken", message: "This browser could not read that file." };
}
