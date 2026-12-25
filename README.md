# Echo

**Is it the same song? Show the notes, then decide.**

**Live demo:** https://echo.sergushkin.dev

Echo is a concept prototype for music similarity cases: compare a registered work with a new track and get a report that shows *where* they match, *how* (melody, rhythm, harmony, lyrics, sound), *how common* the matched material is, and *what a person should do next*. The engine suggests; a human decides.

![Similarity report](docs/screenshots/report.png)

![Choosing a passage](docs/screenshots/report.gif)

**Why "Echo".** In the Greek myth, Echo is the nymph who can only repeat the words of others. A track that only repeats someone else's melody is what this tool listens for, and the report shows exactly which part came back.

> v0.4 compares an imported MIDI or MusicXML melody with the reference work in the browser, and the report is about those notes. An audio file is decoded and drawn, but with audio alone the verdict is still the fictional sample. Nothing is uploaded. Not affiliated with any collecting society.

## The problem

Fingerprinting answers "is this the same recording?". Plagiarism is a harder question: partial similarity between *different* compositions, often a few bars of a hook moved into another key and tempo. Today that judgement lives in expert reports (notated excerpts, audio exhibits, prior-art research) and in committees, while the software around it outputs scores without reasons.

People who need a clear answer they can defend:
- rights-society and publisher analysts who triage claims and monitoring alerts *(assumption)*;
- legal and A&R teams checking a release before it ships *(assumption)*;
- forensic musicologists who need a fast first pass and a clean evidence pack *(assumption)*.

## Landscape in one paragraph

Fingerprinting and content ID (Audible Magic, BMAT, ACRCloud, Pex, YouTube Content ID) match recordings and, in some cases, covers and melodies. Similarity engines (Cyanite, MatchTune CoverNet, Sureel) return scores through APIs. AI-music detectors (Deezer, Ircam Amplify, Believe) return a probability that a track was generated. Forensic musicologists deliver the explainable part by hand. We found no commercial product with a public, explainable two-track report. Academic work (e.g. [segment-based plagiarism detection, arXiv 2601.21260](https://arxiv.org/html/2601.21260)) already outputs the right data shape: matched segment pairs with timestamps and a reason. Echo designs the screen for that shape. Details and sources: [docs/landscape.md](docs/landscape.md).

## Core flow

1. **Cases** — open and closed cases, each with a named verdict and a one-line headline.
2. **New comparison** — pick the reference work from the catalogue, add a track (decoded in the browser) or a MIDI/MusicXML transcription (compared in the browser), watch five analysis steps (simulated).
3. **Report** — the verdict in words, both tracks, two linked waveforms, matched segments, and per segment: the melody note by note, the match per dimension, prior art and evidence. Play the reference, the query, or both (synthesised from the transcription, panned left/right).
4. **Decision** — send to a musicologist, close as common material, or dismiss. Each action shows its effect first and can be undone.

| Cases | New comparison | Segment evidence |
|---|---|---|
| ![Cases](docs/screenshots/cases.png) | ![New comparison](docs/screenshots/new.png) | ![Segment](docs/screenshots/segment.png) |

## Design decisions

- **Named states, not a percentage.** *Strong match / Needs expert review / Low concern*, each with a reason. A bare "87%" invites arguments about the number; a state says what to do. The numbers are still there, second.
- **Similarity is not significance.** A falling scale can match 82% and mean nothing. Every segment shows **prior art** (how many earlier works contain the material), so common material is ranked down.
- **Remove key and tempo before comparing.** The piano roll moves the query back into the reference key by default, so matching notes sit on top of each other and the differences are dashed.
- **Linked waveforms, own time scales.** Ribbons connect a range in the reference to its partner in the query, so offsets are visible at a glance.
- **Evidence you can hear.** The player synthesises the transcribed notes, so the evidence can be played without shipping any recording.
- **The person decides.** Signals such as "possibly AI-generated" are context, never the verdict. Every decision previews its effect and can be undone.
- **A studio report, not a dashboard.** Near-black page, hairline rules, a serif verdict, mono clocks. Amber marks a match and nothing else. The two tracks are told apart by position, and by a solid edge against a dashed one.
- **Colour is never the only signal.** Each state has an icon and a word. Text is WCAG AA on the dark ground.

More in [docs/design-system.md](docs/design-system.md) and [docs/product.md](docs/product.md).

## Stack

Next.js 16 (App Router, static export of every case), React 19, TypeScript, Tailwind CSS 4, Instrument Serif and IBM Plex, lucide icons, Web Audio for the melody player and for decoding an uploaded file. Hosted on Cloudflare Pages at https://echo.sergushkin.dev (`npm run build`, output `out`). Architecture: [docs/architecture.md](docs/architecture.md).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # typecheck + production build
npm run lint
```

## Roadmap

- **v0.1 — Design freeze.** Core flow on mock data: cases, new comparison, report, decision.
- **v0.2 — Echo.** Renamed from Symphony. The report is a dark studio page: serif verdict, mono clocks, one amber for matches.
- **v0.3 — Real input.** Decode an uploaded file in the browser (Web Audio) and draw its real waveform. Import a MIDI or MusicXML excerpt as the query transcription. With no file, the sample cases are unchanged. Nothing is uploaded.
- **v0.4 — First engine (this release).** Aligns an imported melody with each reference passage in the browser, in any key and at any speed, and returns segments in the same shape as `lib/types.ts`. It measures melody and rhythm. Harmony, lyrics and sound read "not measured", and prior art is still the sample.
- **v0.5 — Evidence pack.** Export a case as PDF: verdict, segments, notation, prior art, decision log.
- **v0.6 — Review workflow.** Assign, comment, audit trail; musicologist view with notation instead of piano roll.
- Later: lyrics alignment, stem separation, provenance signals from third-party detectors, German UI.

## Licence

Code: [MIT](LICENSE). No third-party audio is included.

## Credits

- Fonts, SIL Open Font License, via `next/font`: Instrument Serif, IBM Plex Sans, IBM Plex Mono. The same three faces are set on [agentic-ui](https://github.com/sergushkincom/agentic-ui); Echo takes the pairing, not the CSS.
- An earlier pass used [Solid Glass](https://github.com/deeplethe/solid-glass) (MIT). It is no longer in the stylesheet. See [docs/design-system.md](docs/design-system.md).
