# Design system — Echo on Solid Glass

Echo's material is [Solid Glass](https://github.com/deeplethe/solid-glass) (DeepLethe, MIT), which describes itself as a design system for AI applications: material, physical, tactile, technical. Echo uses it because it reads like precise studio hardware (a mixing console, a rack unit): calm, exact, built to be looked at for hours. That is the register a forensic audio tool needs. It also keeps the page neutral grey, so colour is free to mean evidence.

## What was taken from Solid Glass

Adapted from `src/solid-glass.css` (MIT, © 2026 DeepLethe), credited in the README.

| Solid Glass idea | In Echo |
|---|---|
| **The finish is at the edge.** Rim of light on top, hairline round, shadow gathered below; never a gradient on the face | `.glass-card`, `.glass-pop`, `.glass-control` box-shadow stacks, same values |
| **Depth is thickness.** panel < card < popover; thicker = more opaque | Header = `.glass-panel`, report blocks = `.glass-card`, decision panel = `.glass-pop` (it floats over the report) |
| **One state.** Hovered, chosen, held open = one small pane of clear glass | `.glass-chosen` on the selected segment (tabs and waveform hit area), the picked catalogue work and the running analysis step |
| **Solid primary.** The pressed-for button is a pane the colour of the ink, lit on top, shaded below | `.glass-primary`: New comparison, Start analysis, Confirm, and the decision you are about to confirm |
| **Field.** Clear glass to type on; focus brightens its line, no thick ring | `.glass-field`: catalogue search, decision note |
| **Groove.** A track cut into the surface: shade under the upper lip, light on the lower one | `.glass-well`: dimension meters, piano roll, summary stats, drop zone, finished analysis steps |
| **Mark.** A chart bar is a pane standing on its edge | Meter fill carries the mark rim |
| **Motion means running.** Nothing moves to decorate; a slow glint across the label of what is running | Removed the entrance animation; `.glint` on the running analysis step only |
| **Without transparency** | `prefers-reduced-transparency` drops the blur and makes panes opaque; edges stay |
| Palette | Neutral grey page (`oklch(0.925 0.007 265)` light, `oklch(0.16 0 0)` dark), faint light under the glass in light mode only, Geist + Geist Mono |

## What Echo adds

**Colour means evidence.** Solid Glass draws charts in greys. Echo keeps everything grey except:

| Token | Light | Dark | Meaning |
|---|---|---|---|
| `track-a` | `oklch(0.5 0.17 255)` | `oklch(0.72 0.14 252)` | Reference (blue), built on Solid Glass's `link`/`status-done` hue |
| `track-b` | `oklch(0.58 0.17 45)` | `oklch(0.76 0.15 55)` | Query (orange), built on `status-interrupted`; blue/orange stays apart for common colour-blindness |
| `state-strong` | red | red | Strong match (from `destructive`) |
| `state-review` | amber | amber | Needs expert review (from `status-interrupted`) |
| `state-low` | green | green | Low concern (from `success`) |
| `track-idle` | grey 22% | white 16% | Waveform outside any match |

A state is always icon + word + colour, never colour alone.

## Components on the material

| Component | Material |
|---|---|
| Waveforms | Bars are marks: idle grey, matched ranges in track colour, selected range at full strength; the selected range wears `.glass-chosen` |
| Ribbons | State colour at low opacity with a non-scaling hairline; the selected ribbon is thicker and brighter |
| Piano roll | Sits in a groove. Reference note full row, matching query note lower half, differing query note dashed |
| Decision panel | The thickest pane (`.glass-pop`), sticky on tablet and desktop; actions are glass controls, the chosen one turns solid |
| Track cards | Tinted panes in the track's soft colour |

## Type
Geist for everything, semibold and tight for headings; Geist Mono for timecodes, counts and labels (the machine facts). The serif of v0.1 was dropped: hardware does not use a book face.

## Themes
Light is "the same panes in daylight"; dark is the material as designed. Dark follows `prefers-color-scheme`. Every text/background pair is chosen for WCAG AA.
