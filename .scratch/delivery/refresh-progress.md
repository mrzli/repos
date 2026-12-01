# Queue: progress output for refresh

Branch: `refresh-progress`, base `f925f6a`.

## 1. Print progress while `refresh` and `generate` run

- Status: integrated
- Times: 2026-12-01, started 15:43, implementer run 2 min 5 s, integrated directly on the branch
- Depends on: none
- Implementer: Sonnet, a fresh agent, because the change spans several units but leaves no design question open. Review: Opus.
- Decision:
  - Print one line to stderr as each slow step starts or finishes, so the user sees where the run is. Plain lines, no spinner or terminal control codes, so the output stays readable when piped or logged.
  - `refresh` reports its git steps: checking the branch and working tree, fetching, checking for unpushed commits, reading the GitHub token, pulling, committing, pushing.
  - Loading from GitHub reports: loading the authenticated user, the number of personal repositories loaded, the organizations found, and for each organization its position and repository count, such as `Loaded 12 repositories from mrzli-jslib (3/7).`
  - `generate` shows the same GitHub loading progress.
  - Design: `loadRepositoryData` (and `writeReadme`, which calls it) takes a progress callback as a parameter that receives typed progress events, such as a discriminated union; it does not print or format text itself. The commands own the wording and write to stderr. A formatter for the events shared by both commands lives in one place, not duplicated. No default callback: every caller passes one.
  - Keep the final summary lines as they are.
  - Add tests for the event formatter if it is a pure function. Update `SETUP.md` to say the commands print progress to stderr.
- Footprint: `src/github/api.ts`, `src/readme/write.ts`, `src/commands/refresh.ts`, `src/commands/generate.ts`, a new formatter module beside the commands or in `src/shared/`, `test/**`, `SETUP.md`.

## Result

- Commits: bf501f7, 5a1ac38.
- Measurements: Sonnet, no restarts or takeovers. The Opus review found two minor findings and one nit, all fixed in one round. The first run of the checks passed. About 66k tokens.
