# Tomatillo — Pomodoro Timer

A minimal, client-only Pomodoro timer built with React 19, TypeScript, Tailwind CSS v4, and Vite. Work, short-break, and long-break phases with configurable durations, synthesized alarm feedback, and a history log with total active focus time. No backend, no network calls, no persistence — state resets on reload **by design**.

**Live demo:** [pomodoro-timer-one-tau.vercel.app](https://pomodoro-timer-one-tau.vercel.app)

## Features

- **Pomodoro phases** — work, short break, and long break. Defaults: 25 / 5 / 15 minutes, configurable in **Timer Settings → Time (Minutes)**.
- **Exact timer controls** — start, pause, reset, and skip (cycles work → short break → long break).
- **Phase transitions** — on completion the timer advances work → short break (and break → work), with optional auto-start of breaks and work sessions.
- **Settings clamps** — duration and volume inputs are clamped to safe ranges.
- **History Log** — completed phases plus **Total Active Focus** minutes.
- **Accessible & responsive** — all controls have accessible names and ≥24 px hit targets; the layout holds at every audited viewport width.

## Sound & Alarm

Alarm and feedback sounds are **synthesized at runtime with the Web Audio API** — no binary audio asset (e.g. an `.mp3` file) is shipped or loaded. The "Sound Config" panel offers three synthesized presets — `bell` (sine, 587.33 Hz), `digital` (triangle, 880 Hz), and `retro` (sawtooth, 440 Hz) — plus a volume control. The alarm plays automatically whenever the timer completes a phase (work → break or break → work).

## Development

```sh
npm install
npm run dev       # start Vite dev server
npm run build     # type-check (tsc -b) + production build
npm run lint      # ESLint
npm test          # Vitest, single run (npm run test:watch to watch)
npm run preview   # preview the production build
```

Requires Node `^20.19.0 || >=22.12.0` (see `engines` in `package.json`).

## Testing

24 unit tests across 7 files (`*.test.ts` / `*.test.tsx`) cover the timer engine (decrement, resume, reset, skip-phase chain), settings clamps, time formatting, the history log, the alarm/notification path, and the timer UI. CI (`.github/workflows/ci.yml`) runs lint, test, and build on every push and pull request.

## Deployment

Deploys to Vercel as a static Vite app with SPA fallback — `vercel.json` routes all non-file paths to `index.html`.

## Claim Verification

Every claim this README makes, with its evidence in-repo:

| # | Claim | Evidence | Result |
|---|-------|----------|--------|
| 1 | Pomodoro phases: work / short break / long break, defaults 25 / 5 / 15 min, configurable | `src/context/TimerProvider.tsx` (`defaultSettings`); `TimerProvider.test.tsx` (skip chain 25:00 → 05:00 → 15:00) | PASS |
| 2 | Timer start / pause / reset / skip math is exact (decrement, resume, reset) | `src/context/TimerProvider.test.tsx` | PASS |
| 3 | On completion: work → short break and break → work, with optional auto-start | `src/context/TimerProvider.tsx` (transition effect); `TimerProvider.test.tsx` | PASS |
| 4 | Settings inputs clamped to safe ranges | `src/components/Settings.test.tsx` | PASS |
| 5 | Sound & alarm synthesized at runtime (bell / digital / retro + volume); no binary audio asset shipped | `src/context/TimerProvider.tsx` (`playSound`, Web Audio oscillator presets); preset selector in `src/components/Settings.tsx`; no `.mp3` in tree | PASS |
| 6 | Alarm plays automatically on phase completion | `src/context/TimerProvider.tsx` (transition side-effect) | PASS |
| 7 | History Log tracks completed phases and Total Active Focus minutes | `src/components/HistoryLog.tsx`; `HistoryLog.test.tsx` | PASS |
| 8 | Stateless by design: state resets on reload (no persistence layer) | `src/context/TimerProvider.tsx` (no storage APIs); `.full-review.md` INFO-002 | PASS (documented behavior) |
| 9 | All interactive controls named and ≥24 px targets | `aria-label`s in `src/components/`; sizing in `src/index.css` | PASS |
| 10 | Responsive shell: zero overflow / off-viewport elements at 7/7 audited viewport widths | `.full-review.md` §9 matrix | PASS |
| 11 | 24 automated tests across 7 files, `npm test` green | `vitest.config.ts` + `*.test.{ts,tsx}` | PASS |
| 12 | CI runs lint, test & build on every push / PR | `.github/workflows/ci.yml` | PASS |
| 13 | Vercel deploy with SPA fallback | `vercel.json` routes | PASS (config verified; live deploy not exercised) |
| 14 | Requires Node `^20.19.0 || >=22.12.0` | `package.json` `engines` | PASS |
| 15 | MIT licensed | `LICENSE`; `package.json` `license` | PASS |

## License

MIT — see [LICENSE](LICENSE).
