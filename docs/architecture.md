# Architecture

## Today (v0.1)
```
app/
  page.tsx               Cases list (server component, static)
  new/page.tsx           New comparison (client: catalogue search, file drop, simulated stages)
  cases/[id]/page.tsx    Report route; generateStaticParams pre-renders every case
components/
  case-report.tsx        Report layout and selected-segment state (client)
  waveform-compare.tsx   Two waveforms + ribbons (SVG) with button hit areas
  segment-detail.tsx     Segment header, dimension meters, prior art, evidence
  piano-roll.tsx         Note-by-note overlay + Web Audio melody player
  decision-bar.tsx       Decide → preview effect → confirm → undo
  state-badge.tsx        Named state = icon + word (amber only for a strong match)
lib/
  types.ts               Domain model (Case, Track, Segment, Note, Evidence)
  mock.ts                Fictional cases
  waveform.ts            Seeded, deterministic mock waveform peaks
  states.ts, format.ts   Labels, hints and formatting
```
Everything is statically rendered; the only client state is the selected segment, the analysis animation and the decision. No data leaves the browser.

## The contract
`lib/types.ts` is the contract between UI and engine. A `Segment` holds the time range in both tracks, the transposition and tempo ratio, scores per dimension, a named state with a reason, both note sequences, prior art and evidence. Any engine that returns this shape plugs into the existing screens.

## Next (v0.2–v0.3)
```
Upload ─▶ /api/analyse ─▶ decode + fingerprint ─▶ stem separation ─▶ transcription (notes, chords)
                                     │                                        │
                                     └──────────── alignment (transposition- and tempo-invariant)
                                                              │
                                                 prior-art lookup (n-gram index over catalogue melodies)
                                                              │
                                                   Case JSON (lib/types.ts) ─▶ report
```
- Start in the browser: decode audio with Web Audio, draw the real waveform, accept MIDI/MusicXML as transcription.
- First engine: interval + rhythm sequences, local alignment (Smith–Waterman style), 4-bar windows; matches the data shape used in [arXiv 2601.21260](https://arxiv.org/html/2601.21260).
- Persistence and review workflow later (case log, comments, audit trail).

## Quality gates
`npm run lint`, `npm run build` (includes typecheck). Accessibility: keyboard reachable segment list, `role="meter"` for dimensions, `aria-live` for analysis and decisions, reduced-motion respected.
