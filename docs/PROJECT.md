# Project

Echo is a concept prototype for a music similarity report. It compares two tracks and shows the matched passages, the evidence and a verdict a person can accept or set aside.

## Hosting

Cloudflare Pages at https://echo.sergushkin.dev. Static export only. Build command `npm run build`, output directory `out`. No server code.

## Done

- Cases, a new comparison, the report and a decision that previews its effect and can be undone.
- A person can add an audio file on a new comparison. The browser decodes it with the Web Audio API and draws that waveform on the report, in place of the sample waveform. A MIDI or MusicXML excerpt can be imported as the query melody. The bytes stay in the browser.
- An imported melody is compared with every passage of the reference work, in the browser (`lib/align.ts`). It finds the line in any key and at any speed, and computes the state, the reason, the melody and rhythm scores and the piano roll. Harmony, lyrics and sound read "not measured". Prior art stays the sample.
- A plain scale run or a passage under seven notes stays "Low concern" even when every note matches.
- With no file, the report is the fictional sample case. With audio alone, the verdict is still that sample.
- Mock cases live in `lib/mock.ts`. The engine returns the shape in `lib/types.ts`.
- The report is a dark studio page: near-black ground, Instrument Serif and IBM Plex, hairline rules, one amber used only where something matches.

## Next

v0.5, an evidence pack: export a case as PDF. Reading a melody out of an audio file is a separate step, and until then the amber on an uploaded recording is the sample.

## Not in this prototype

Accounts, saving a decision, export, and any upload to a server. The README roadmap lists the rest.
