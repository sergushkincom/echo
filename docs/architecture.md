# Architecture

## Today (v0.4)
```
app/
  page.tsx               Cases list (server component, static)
  new/page.tsx           New comparison (client: catalogue, file decode, simulated stages)
  cases/[id]/page.tsx    Report route; generateStaticParams pre-renders every case
components/
  case-report.tsx        Report layout, selected segment, local file when one was added
  query-intake.tsx       Audio drop and MIDI/MusicXML import, with the read states
  waveform-compare.tsx   Two waveforms + ribbons (SVG). Query peaks can be a real file
  waveform-strip.tsx     One file's waveform, same hairlines, no amber
  segment-detail.tsx     Segment header, dimension meters, prior art, evidence
  piano-roll.tsx         Note-by-note overlay + Web Audio melody player
  decision-bar.tsx       Decide → preview effect → confirm → undo
  state-badge.tsx        Named state = icon + word (amber only for a strong match)
  case-lists.tsx         Cases list; hover preview on a fine pointer
  case-preview.tsx       Cursor-following card: vinyl and two melody lines
lib/
  types.ts               Domain model (Case, Track, Segment, Note, Evidence)
  mock.ts                Fictional cases, used when nothing has been added
  align.ts               First engine: imported melody against each reference passage
  waveform.ts            Seeded mock peaks, and the bar count a real file is reduced to
  audio-decode.ts        Web Audio decode → peaks. Samples are dropped after that
  midi.ts, musicxml.ts   Transcription import
  intake.ts              This tab's file, in sessionStorage. Nothing is uploaded
  states.ts, format.ts   Labels, hints and formatting
```
Everything is statically rendered. Client state is the selected segment, the analysis animation, the decision, and any file decoded in this tab. No data leaves the browser.

## The contract
`lib/types.ts` is the contract between UI and engine. A `Segment` holds the time range in both tracks, the transposition and tempo ratio, scores per dimension, a named state with a reason, both note sequences, prior art and evidence. Any engine that returns this shape plugs into the existing screens.

## The engine (v0.4)
`lib/align.ts` runs in the browser, only when a MIDI or MusicXML melody was imported.

1. Chords are reduced to their top note.
2. For every key shift, the whole reference passage is aligned inside the melody. Both ends of the melody are free. Swapped, extra and missing notes cost a little.
3. The median note-length ratio is the stretch. Rhythm is the share of note-to-note lengths that keep it.
4. Melody and rhythm together pick the best place and the named state.

Thresholds were set against random tunes of 30 to 600 notes, so an unrelated melody lands on "Low concern". A plain scale run and a passage under seven notes never go higher than that.

## Later
```
Audio ─▶ stem separation ─▶ transcription (notes, chords) ─▶ align.ts ─▶ prior-art lookup ─▶ report
```
- Reading notes from a recording is what is missing between the uploaded audio and the engine. The hosting is static, so it would have to run in the browser too.
- Prior-art lookup: an n-gram index over catalogue melodies. Data shape as in [arXiv 2601.21260](https://arxiv.org/html/2601.21260).
- Persistence and review workflow (case log, comments, audit trail).

## Quality gates
`npm run lint`, `npm run build` (includes typecheck). Accessibility: keyboard reachable segment list, `role="meter"` for dimensions, `aria-live` for analysis and decisions, reduced-motion respected.
