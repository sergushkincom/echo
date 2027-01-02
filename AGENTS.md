# Echo

Concept prototype of a music similarity report. All tracks, people and numbers are fictional.

The screens are cases, a new comparison, and a case report. `lib/mock.ts` is the data. `lib/types.ts` is the contract. Do not change either when the task is visual.

Amber (`--mark`) means a match: waveform samples, the passage you are reading, coinciding notes, a high dimension score, the words "Strong match". Do not use it on buttons or rules.

The page is dark only. Keep keyboard focus visible and honour `prefers-reduced-motion`.

Hosting is Cloudflare Pages at https://echo.sergushkin.dev. Static export only: `npm run build` writes the site to `out`. No server code (no API routes, middleware, server actions, ISR, Pages Functions, or `_worker.js`).

`npm run lint`, `npm run build` and `npm run test:e2e` (accessibility, needs the build) before a change is done.
