# Landscape

Researched 4 Dec 2026. Vendor accuracy numbers are the vendors' own claims. "(not public)" / "n/a" = not public or not verified.

## Key distinction (why the categories matter)
- **Fingerprinting** matches the *same recording*. **Cover/melody matching** matches the *same composition* in a different recording. **Plagiarism** is *partial* similarity between *different* compositions (a 4-bar hook, a chord loop) — a different problem ([arXiv 2601.21260](https://arxiv.org/html/2601.21260)). **AI detection** asks "was this generated?" — not "what was copied?".
- **Takeaway:** nobody commercial ships a public, explainable *two-track plagiarism report*. That is the gap Symphony can design for.

## (a) Audio fingerprinting / content ID
| Product | What it does | Who buys | Pricing | UI notes | Link |
|---|---|---|---|---|---|
| **Audible Magic** | Content ID/fingerprinting; partnered with Udio (Apr 2025) to fingerprint AI tracks and check for infringements; SoundCloud partnership (Oct 2024) | UGC platforms, AI music services | not public (not public) | B2B API; no public report UI found | [newsroom](https://www.audiblemagic.com/newsroom/), [Udio](https://www.audiblemagic.com/2025/04/30/udio-partners-with-audible-magic-to-fingerprint-ai-generated-tracks-and-to-check-for-infringements/) |
| **BMAT Vericast** | Fingerprint-based usage tracking; claims 8,000 broadcasters, 100 CMOs, 80+ DSPs. Also AI-detection research (AI-OpenBMAT, ICASSP 2026) | CMOs, publishers, labels | not public | Pitch: "audio and video evidence synched with EPG data" to back claims | [Vericast publishers](https://www.bmat.com/vericast-publishers/), [paper](https://arxiv.org/html/2602.06823) |
| **ACRCloud** | Music recognition, broadcast monitoring, **Cover Song Identification**, **Humming Recognition**; >150M tracks (own claim) | PROs & labels, broadcasters, UGC platforms, apps | usage-based, behind login; 14-day free trial | Console + API; result fields not described on page (not public) | [cover songs](https://acrcloud.com/cover-song-identification), [humming](https://acrcloud.com/humming-recognition/) |
| **Pex** (Vobile, acq. Apr 2025) | Attribution Engine: audio + video + **melody matching** + phonetic (lyrics) matching for covers, live, sampling | rightsholders, platforms | not public | Blog only; no public match UI (not public) | [R&D post](https://pex.com/blog/building-attribution-engine-how-rd-fuels-our-groundbreaking-products/), [Attribution Engine](https://pex.com/blog/introducing-attribution-engine/) |
| **YouTube Content ID** | Auto-claims matching content; block / monetise / track, per region | rightsholders; creators receive claims | free to qualifying owners | Studio "Content used" section; claims can target **segments**; manual claims show a visualisation of where claimed content appears in the video | [claims help](https://support.google.com/youtube/answer/6013276), [manual claims blog](https://blog.youtube/news-and-events/better-tools-to-resolve-manual-content-id-claims/) |
| **Shazam** (Apple) | Consumer recognition (record → result) | consumers | free | Listening state with pulsing rings; result = artwork, title, play CTA; track info list with "Recognised" timestamp | Mobbin: [listening](https://mobbin.com/screens/dbaaabb8-3e1a-42b3-b08a-742054c4924c), [track info](https://mobbin.com/screens/e00c3136-a5fa-4ce1-9bba-93472b83b4cc) |
| **SoundAware** (GEMA majority-owned) | Music/event/media recognition for CMOs, broadcasters | CMOs | not public | (not public) | [GEMA release](https://www.gema.de/en/w/gema-acquires-soundaware-group) |

## (b) Musical similarity & plagiarism analysis
| Product | What it does | Who buys | Pricing | UI notes | Link |
|---|---|---|---|---|---|
| **MatchTune CoverNet** | AI copyright detection beyond fingerprinting: unlicensed covers, AI vocal clones, music in video; claims 99.9% | publishers, CMOs/PROs, labels | trial via A2IM; otherwise (not public) | web app (not public) | [Hypebot](https://www.hypebot.com/hypebot/2023/10/keep-an-eye-on-your-copyrights-with-covernet.html), [A2IM](https://a2im.org/a2im-ams-matchtune) |
| **Cyanite** | Music tagging + **similarity search** (by track ID / upload); Advanced Search gives multi-track similarity **scores** | catalogues, publishers, sync | enterprise = API subscription + usage fees | Web app with search results list | [FAQ](https://cyanite.ai/faq/), [site](https://cyanite.ai/) |
| **Musiio → SoundCloud** | Acquired May 2022; B2B audio reference search, tagging, playlisting | was B2B; now internal | n/a | n/a | [SoundCloud press](https://press.soundcloud.com/213899-soundcloud-acquires-cutting-edge-music-ai-company-musiio) |
| **Sureel** (Warner Music, acq. Jun 2026) | AI attribution: "AI DNA" for generated works; probes how closely unlicensed content can be recreated; STIM's attribution provider | labels, CMOs (STIM) | n/a | (not public) | [TechCrunch](https://techcrunch.com/2026/06/10/warner-music-acquires-ai-attribution-startup-sureel-ai), [Billboard](https://www.billboard.com/pro/warner-music-group-acquires-sureel-ai/) |
| **Musical AI** (ex-SOMMS AI) | Attribution & rights compliance for GenAI music | GenAI companies | n/a | (not public) | [CB Insights](https://www.cbinsights.com/compare/sommsai-vs-sureelai) |
| **Academic: segment-based plagiarism detection** | 4-bar segments, melody/vocal/chord transcription; output = **matched segment pairs with timestamps + relation label + reason** (melody, vocal, chord). SMP dataset (72 pairs) | research | open | Paper tables only — perfect spec for a UI | [arXiv 2601.21260](https://arxiv.org/html/2601.21260) |
| **Academic: MelodySim** | Audio-based melody-aware similarity; decision matrix shows *where* plagiarism may occur | research | open | matrix visual | [arXiv 2505.20979](https://arxiv.org/html/2505.20979v2) |
| **Forensic musicologists** (e.g. Musicologize) | Transcription → comparative analysis (melody, harmony, rhythm, structure) + prior-art; deliverables: clearance opinion, report with **notated excerpts and audio exhibits** | lawyers, labels, publishers, writers | per engagement (not public) | Human report: side-by-side notation, audio exhibits | [Musicologize](https://www.musicologize.com/forensic-musicology-services) |

## (c) AI-generated music detection
| Product | What it does | Who buys | Pricing | UI notes | Link |
|---|---|---|---|---|---|
| **Deezer AI detection** | Tags fully AI tracks, removes from recommendations, demonetises; offered to other platforms since 29.01.2026; Sacem tested; claims 99.8% | distributors, CMOs, DSPs | by deal | API-first + dashboards, reporting, **audit trails**; listener-facing "AI-generated" label | [Deezer Business](https://business.deezer.com/ai-detection/), [TechCrunch](https://techcrunch.com/2026/01/29/deezer-makes-it-easier-for-rival-platforms-to-take-a-stance-against-ai-generated-music) |
| **Ircam Amplify AIMD** | Analyses raw waveform → **probability score of AI generation** per track; claims 99%, <1% FP, 250k tracks/h | DSPs, distributors, labels, CMOs | not public | web app at aimd.ircamamplify.com (not public) | [Ircam](https://www.ircam.fr/en/ircam/ircam-amplify), [MBW](https://www.musicbusinessworldwide.com/icram-amplify-unveils-ai-tool-to-detect-ai-generated-music/) |
| **Believe AI Radar** | In-house detector (masters 98%, deepfakes 93%, own figures) for distribution gatekeeping | internal (Believe/TuneCore) | n/a | n/a | [MBW](https://musicbusinessworldwide.com/believe-has-developed-its-own-ai-made-music-detector-with-98-accuracy-what-might-this-mean-for-the-future) |
| **BMAT research** | Detectors degrade in broadcast: F1 < 60% for background/short music | — | — | Useful honesty: confidence must depend on context | [arXiv 2602.06823](https://arxiv.org/html/2602.06823) |

## (d) Rights-management platforms for CMOs
| Product | What it does | Who buys | Pricing | UI notes | Link |
|---|---|---|---|---|---|
| **Spanish Point Matching Engine** | Cloud platform: repertoire, usage ingestion, matching, distribution; AI module announced Apr 2026, fraud module planned | Teosto, Koda, TONO, SOCAN, IMRO | not public | (not public) | [Teosto](https://www.teosto.fi/en/teosto-to-overhaul-its-reporting-and-distribution-system-with-spanish-point-technologies/), [SOCAN](https://www.socan.com/socan-announces-new-partnership-with-spanish-point-technologies/) |

## Best-in-class from other fields (pattern sources)
| Product | Pattern | Link |
|---|---|---|
| **Grammarly Authorship report** | Summary bar (% human / AI / copied / unknown) on top, highlighted body, **replay timeline** at bottom | [Mobbin](https://mobbin.com/screens/c789a7ca-98de-4166-a688-9de4827d7708) |
| **Semrush content review** | **Side-by-side Original vs New** with aligned rows, score + industry average | [Mobbin](https://mobbin.com/screens/ed82aafc-c4dc-442d-87fc-359f7347f940) |
| **Epidemic Sound "Create versions"** | Waveform with a **highlighted region** + context menu (play / use / avoid selection); stacked waveforms per version | [Mobbin](https://mobbin.com/screens/7fab6195-a0f4-4b6b-8fdd-1808132b7b0a) |
| **Descript / Riverside** | Multi-track waveform timeline, shared playhead, transcript linked to audio | [Descript](https://mobbin.com/screens/bb36265f-c007-44b7-b9d9-6ae8f3b8dda7), [Riverside](https://mobbin.com/screens/0bf176f9-cd47-444a-9ea3-6fb29c04f769) |

## Patterns to borrow
| # | Pattern | Best seen in | Why it works | Fit for Symphony | Standard / Differentiator |
|---|---|---|---|---|---|
| 1 | **Stacked dual waveform with linked segment pairs** (A on top, B below, connectors between matching regions) | Descript (stacking) + arXiv segment pairs | Shows *where* in both tracks at once | Core view | Differentiator |
| 2 | **Summary verdict bar** (overall similarity + breakdown by melody / harmony / rhythm / lyrics / timbre) | Grammarly authorship | Answer first, detail second | Report header | Differentiator |
| 3 | **Region on waveform + context menu** (play A, play B, play A↔B alternating, add to evidence) | Epidemic Sound | Listening is the proof | Every match | Standard (audio tools) |
| 4 | **Side-by-side aligned comparison** of the matched excerpt (piano-roll / notation, diff colouring) | Semrush, forensic reports | Experts reason in notes, not waveforms | Match detail drawer | Differentiator |
| 5 | **Confidence with reasons + caveats** ("low: short excerpt, background music") | BMAT research (my take) | Avoids false certainty | Per match + overall | Differentiator |
| 6 | **Evidence pack / export** (clips, timestamps, method, version) | BMAT Vericast, forensic reports | Users must argue a case to someone else | Export PDF/JSON | Standard for B2B |
| 7 | **Audit trail** (who ran, model version, decisions) | Deezer | Trust + replicability | Footer/side panel | Standard for B2B |
| 8 | **Branded analysing state with hint** | Shazam | Waiting feels purposeful | Upload → analysing | Standard |
| 9 | **Segment markers on a timeline + clear consequence + action** | YouTube Content ID | Tells "so what" | Verdict actions (dismiss / escalate / request review) | Standard |
| 10 | **Prior-art check** ("this phrase also appears in 3 older works") | forensic musicology | Common melodic material ≠ copying | Match detail | Differentiator |

## Anti-patterns
- **Bare percentage** ("87% similar") with no dimension, no location — Ircam-style single score used as verdict.
- **Binary "plagiarism yes/no"** — infringement is a legal conclusion for a court ([Musicologize](https://www.musicologize.com/forensic-musicology-services)); the tool should say "similar, here's why", never "guilty".
- **Waveform-only evidence** — waveforms show loudness, not melody; useless for composition similarity.
- **Hidden method** — GEMA's own Suno release doesn't say how similarity was shown; a black box is weak evidence.
- **Upsell/paywall inside the core check** (Jasper plagiarism checker asks to add funds — [Mobbin](https://mobbin.com/screens/e11ffd34-e484-44fb-88fa-2fd711ae8b38)).
- **No empty/error states** for: mono/short clips, no match found, unsupported file, analysis failed.
