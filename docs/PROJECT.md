# Project

Echo is a concept prototype for a music similarity report. It compares two tracks and shows the matched passages, the evidence and a verdict a person can accept or set aside.

## Hosting

Cloudflare Pages at https://echo-exy.pages.dev. Static export only. Build command `npm run build`, output directory `out`. The old Vercel URL stays up for now. No server code.

## Done

- Cases, a new comparison, the report and a decision that previews its effect and can be undone.
- A person can add an audio file on a new comparison. The browser decodes it with the Web Audio API and draws that waveform on the report, in place of the sample waveform. A MIDI or MusicXML excerpt can be imported as the query melody. The bytes stay in the browser.
- With no file, the report is the fictional sample case. The verdict and the passages are still that sample: alignment of an uploaded file is the next step.
- Mock cases live in `lib/mock.ts`. The shape a future engine would return is `lib/types.ts`.
- The report is a dark studio page: near-black ground, Instrument Serif and IBM Plex, hairline rules, one amber used only where something matches.

## Next

v0.4, a first engine: align two melodies (interval and rhythm, transposition-invariant) and return segments in the `lib/types.ts` shape. Then the amber on an uploaded file can be a result for that file.

## Not in this prototype

Accounts, saving a decision, export, and any upload to a server. The README roadmap lists the rest.
