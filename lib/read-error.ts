export type FileFault = "too-large" | "unsupported" | "broken" | "empty";

export class FileReadError extends Error {
  readonly fault: FileFault;

  constructor(fault: FileFault, message: string) {
    super(message);
    this.name = "FileReadError";
    this.fault = fault;
  }
}
