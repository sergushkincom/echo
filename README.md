# Echo

**Is it the same song? Show the notes, then decide.**

**Live demo:** https://echo-similarity.vercel.app

Echo is a concept prototype for music similarity cases: compare a registered work with a new track and get a report that shows *where* they match, *how* (melody, rhythm, harmony, lyrics, sound), *how common* the matched material is, and *what a person should do next*. The engine suggests; a human decides.

![Similarity report](docs/screenshots/report.png)

**Why "Echo".** In the Greek myth, Echo is the nymph who can only repeat the words of others. A track that only repeats someone else's melody is what this tool listens for, and the report shows exactly which part came back.

> v0.2 is a designed front end on mock data. Every track, artist, person and number in it is fictional. No audio is analysed and nothing leaves the browser. Not affiliated with any collecting society.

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
2. **New comparison** — pick the reference work from the catalogue, add the track to check, watch five analysis steps (simulated).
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
- **Material: Solid Glass.** Every surface is a thick pane of smoky glass, finished only at its edge (a line of light on top, a hairline, a shadow below), on a neutral grey page. It reads like precise studio hardware, which suits a forensic audio tool, and it leaves colour free to mean evidence: the only hues are the two tracks and the three match states.
- **Colour is never the only signal.** Reference = blue, query = orange (safe for common colour-blindness); states always carry an icon and a word. WCAG AA contrast in light and dark.

More in [docs/design-system.md](docs/design-system.md) and [docs/product.md](docs/product.md).

## Stack

Next.js 16 (App Router, static export of every case), React 19, TypeScript, Tailwind CSS 4 with token variables (Solid Glass material), lucide icons, Web Audio for the melody player. Deployed on Vercel. Architecture: [docs/architecture.md](docs/architecture.md).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # typecheck + production build
npm run lint
```

## Roadmap

- **v0.1 — Design freeze.** Core flow on mock data: cases, new comparison, report, decision.
- **v0.2 — Echo (this release).** Renamed from Symphony; restyled in the Solid Glass material, light and dark.
- **v0.2.1 — Studio night.** Dark theme retuned: graphite panes, cyan reference, coral query, match states kept apart from the query colour.
- **v0.3 — Real input.** Decode an uploaded file in the browser (Web Audio), draw its real waveform; import a MIDI or MusicXML excerpt as a transcription.
- **v0.4 — First engine.** Server route that aligns two melodies (interval and rhythm sequences, transposition-invariant) and returns segments in the same shape as `lib/types.ts`.
- **v0.5 — Evidence pack.** Export a case as PDF: verdict, segments, notation, prior art, decision log.
- **v0.6 — Review workflow.** Assign, comment, audit trail; musicologist view with notation instead of piano roll.
- Later: lyrics alignment, stem separation, provenance signals from third-party detectors, German UI.

## Licence

Code: [MIT](LICENSE). No third-party audio is included.

## Credits

- **[Solid Glass](https://github.com/deeplethe/solid-glass)** by DeepLethe (MIT, © 2026 DeepLethe): the material. Token values and the pane, control, state, primary, field and groove rules in `app/globals.css` are adapted from its `src/solid-glass.css`. See [docs/design-system.md](docs/design-system.md) for what was taken and what changed.
- Fonts: Geist and Geist Mono (SIL Open Font License).
