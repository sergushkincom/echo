# Product

## One line
A similarity report for music that a non-musician can act on and an expert can trust: where two tracks match, how, how common the material is, and what to do next.

## Who it is for (assumptions to test)
| User | Job | What they need from the report |
|---|---|---|
| Claims analyst (rights society, publisher) | Triage incoming claims and monitoring alerts | A verdict in words, a next step, a defensible record |
| Legal / A&R | Check a release before it ships | Which passages are risky, and how common they are |
| Forensic musicologist | First pass before a full opinion | Aligned transcriptions, prior art, exportable evidence |

## Principles
1. **Explain, don't score.** Every number has a sentence next to it.
2. **Similarity ≠ significance.** Prior art is part of every segment.
3. **Compare the music, not the recording.** Key and tempo are removed before comparing; the UI shows that it did.
4. **A person decides.** The engine suggests a state; humans escalate, close or dismiss. Signals (e.g. AI provenance) are context.
5. **Every decision previews its effect and can be undone.**

## Scope of v0.1
- Cases list (open / closed), new comparison (catalogue pick + upload, simulated analysis), case report, decision bar.
- Mock data in `lib/mock.ts`, fictional throughout.
- Out of scope: real audio analysis, accounts, persistence, notifications, export.

## Match states
| State | Meaning | Typical next step |
|---|---|---|
| Strong match | Same material after removing key and tempo, and not common | Send to musicologist |
| Needs expert review | Related material; chance or common patterns can't be ruled out | Send to musicologist |
| Low concern | Similar but common, or too short to matter alone | Close as common material / dismiss |

## Open questions
- Who owns the decision in a real organisation, and who must be told?
- What threshold of prior art makes material "common"? Per genre?
- Which evidence formats do experts and courts accept (notation, audio exhibits, both)?
- Should the requester see the report, or only the outcome?
