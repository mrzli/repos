# Queue: plain progress output

Branch: `plain-progress`, base `e9ec7c0`.

## 1. Print progress and summaries without Bun's red color

- Status: integrated
- Times: 2026-12-01, started 15:55, fork run 36 s, Opus review about 2 min
- Depends on: none
- Implementer: a fork of the main session, because it is a small change with no design question. Review: Opus.
- Decision:
  - Bun prints `console.error` output in red on a terminal. Progress lines and the final summary lines of `refresh` and `generate` must print plain, so red means only a failure.
  - Add one exported function in `src/commands/progress.ts` that writes a message and a newline with `process.stderr.write`. Use it in `reportGitHubProgress`, for the git steps in `refresh.ts` (replacing its local `reportStep`), and for the summary lines in both commands.
  - Failure messages in both commands' `main().catch` keep `console.error`, so they stay red.
  - Update `SETUP.md` if it describes the output color; otherwise leave it.
- Footprint: `src/commands/progress.ts`, `src/commands/refresh.ts`, `src/commands/generate.ts`, maybe `SETUP.md`.

## Result

- Commit: a4d2124.
- Measurements: implemented by a fork with no restarts. The Opus review found one nit (the file name `progress.ts` now also holds a general status writer), left as is. The first run of the checks passed.
