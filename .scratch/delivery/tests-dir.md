# Queue: tests in a `test/` directory

Branch: `structure-ts-tests`, base `497d4df`.

## 1. Move the tests out of `src/` into `test/`

- Status: integrated
- Times: 2026-12-01, fork run 26 s, review about 2 min
- Depends on: none
- Implementer: a fork of the main session, because it is a small mechanical move. Review: Opus.
- Decision:
  - Move each `src/**/*.test.ts` file to `test/`, a sibling of `src/`, keeping the same subfolders. For example, `test/github/pagination.test.ts`.
  - Update the imports to point into `src/`.
  - Make sure `tsconfig.json` type-checks `test/` and that `bun test` still finds every test.
  - Update `SETUP.md` where it describes where the tests live.
- Footprint: `src/**/*.test.ts`, `test/**`, `tsconfig.json`, `SETUP.md`.

## Result

- Commit: bc1582a.
- Measurements: implemented by a fork with no restarts. The Opus review found nothing. The first run of the checks passed.
