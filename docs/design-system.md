# Design system

Echo is a listening room: a neutral near-black chassis, warm off-white type, hairline rules, and one meter-amber. The amber is a match. It appears on matched waveform samples, the selected passage, coinciding notes, a dimension that scores high, and the words "Strong match". Buttons, rules and focus stay in the ink.

There is no light theme. A forensic report does not flip with the operating system.

## Colour

| Token | Hex | Use |
|---|---|---|
| `--paper` | `#121314` | Page. Near-black, not `#000`. |
| `--ink` | `#e6e2d8` | Text, focus ring, reference notes |
| `--muted` | `#a39e96` | Secondary text. About 7:1 on the page. |
| `--mark` | `#e2b15a` | Matches only |
| `--wave` | `#8b8f96` | Unmatched waveform samples |
| `--rule` | `#2e3136` | Hairlines |
| `--field` | `#181a1e` | Piano roll and the note field |

Reference and query are not two hues. The reference block has a solid edge, the query a dashed one. Waveforms stack, each with its own clock.

A state is always an icon and a word. Strong is amber, review is ink, low concern is muted.

## Type

Instrument Serif for the verdict and section titles. IBM Plex Sans for text. IBM Plex Mono for timecodes, scores and counts, with tabular figures on the whole page. All three are SIL Open Font License, loaded with `next/font`. The same three faces are set on [agentic-ui](https://github.com/sergushkincom/agentic-ui); Echo uses the pairing, not that site's CSS.

| Step | Size | Face |
|---|---|---|
| Display | clamp 32–44px, tracking −0.03em, line-height 1.05 | Serif |
| Section | 24px, tracking −0.02em | Serif |
| Subhead | 17px, weight 500 | Sans |
| Body | 16px, line-height 1.6, measure 62ch | Sans |
| Small | 14px | Sans |
| Data | 13px | Mono |

Section numbers sit in the margin, on the first baseline: 01 verdict, 02 waveforms, 03 the passage, 04 the decision.

## Layout

One shell, 72rem, the same left and right edge on the header, the page and the footer. The report is a text column plus a sticky meta column (case, both tracks, three figures). The decision is a transport along the bottom from 1024px up; on a phone it stays at the end of the report so it does not cover the waveform.

Controls are square. There is no shadow, blur or gradient.

## The instrument

Waveforms are centre-out hairlines. Amber samples are matches, a bracket is the passage you are reading, and a hairline links a range to its partner so the time offset stays measurable. Clocks are zero-padded (`00:52–01:01`) so columns line up. The piano roll draws the reference solid and the query amber on the lower half when the note coincides, dashed when it does not.

## Motion

Hover changes colour in 160ms, ease-out. The analysis step draws a 1px rule across its label while it runs. After a file decodes, its waveform draws in from the left over 420ms. Checking "Remove key shift" slides the query notes into the reference key and leaves a faint trail; coinciding notes then light amber one after another, and the coincide count ticks up. `prefers-reduced-motion` drops these to their finished state and removes transitions. Nothing animates on load.

## Earlier material

v0.2 first used [Solid Glass](https://github.com/deeplethe/solid-glass) (MIT). That material is gone: no panes, no blur, no blue and orange tracks. Nothing in the stylesheet is adapted from it now.
