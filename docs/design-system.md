# Design system — "Score"

Paper and ink, like a printed score; dense, neutral, evidence-first. Research called this direction "Forensic lab".

## Tokens
Defined once in `app/globals.css` as CSS variables, mapped to Tailwind utilities via `@theme inline`. Components use only semantic tokens.

| Group | Tokens | Rule |
|---|---|---|
| Surface | `background`, `surface`, `muted`, `border`, `border-strong` | Paper tones, low contrast between layers |
| Text | `foreground`, `muted-foreground` | AA on every surface, both themes |
| Tracks | `track-a` (blue), `track-b` (orange), `*-soft` | Reference is always blue, query always orange. Blue/orange stay apart for common colour-blindness |
| States | `strong` (red), `review` (amber), `low` (green), `*-soft` | Only for match states, always with icon + word |
| Shape | `radius-card` 10px, `shadow-card` | One radius, one shadow |

Dark mode follows `prefers-color-scheme`; every token has a dark value.

## Type
- **Instrument Serif** — headlines and verdicts: the human sentence.
- **Geist** — UI text.
- **Geist Mono** — timecodes, counts, labels: the machine facts.

## Components
| Component | Rule |
|---|---|
| `StateBadge` | Icon + word + colour. Never colour alone |
| `WaveformCompare` | Own time scale per track; ribbons connect partner ranges; selected = full opacity |
| `PianoRoll` | Reference full row, matching query note lower half, differing query note dashed. "Remove key shift" on by default |
| Dimension meter | Word first ("very high"), number second; hint under each |
| `DecisionBar` | Action → "What happens" → confirm → undo. Dismiss needs a note |

## Motion
One entrance (`animate-rise`, 350 ms, ease-out). Ribbon opacity transitions on selection. All motion off under `prefers-reduced-motion`.

## Writing
Short sentences, plain words, a reason next to every number. Fictional names only in mock data.
