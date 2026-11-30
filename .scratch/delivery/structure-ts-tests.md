# Queue: structure, TypeScript on Bun, and tests

Branch: `structure-ts-tests`, base `4b903503dfbf55c9f83be721eb51bc8509c1ade4`.

The three items touch the same files, so they run as one chain on one agent, in order.
Implementer model: Sonnet (the TypeScript conversion needs judgment across several units).
Review model: Opus.

## 1. Move `scripts/` into a `src/` layout

- Status: integrated
- Times: started 00:44, integrated 00:48 2026-12-01 (implementer run about 4 minutes for the whole chain)
- Depends on: none
- Skill: `refactor`. Behavior stays the same.
- Decision:
  - `src/commands/generate.ts` (from `generate-repos.mjs`) and `src/commands/refresh.ts`: the two entry points.
  - `src/github/api.ts` (from `github-api.mjs`), `src/github/token.ts` (from `github-token.mjs`), `src/github/repository-data.ts` (normalizing and validating GitHub's repository data, plus `compareRepositories`).
  - `src/github/pagination.ts`: `getNextPageUrl`, moved out of the API module so it can be tested without exporting a private helper from `api.ts`.
  - `src/readme/markdown.ts` (from `markdown.mjs`) and `src/readme/write.ts` (from `readme.mjs`, `writeReadme`).
  - `src/shared/process.ts` (`runCommand`) and `src/shared/paths.ts`, with the repository root now two levels up.
  - In this commit, files keep the `.mjs` extension. Item 2 renames them to `.ts`.
- Footprint: `scripts/*`, `package.json`, `SETUP.md`.

## 2. Convert to TypeScript, run by Bun

- Status: integrated
- Times: started 00:44, integrated 00:48 2026-12-01 (implementer run about 4 minutes for the whole chain)
- Depends on: 1
- Skill: `refactor`.
- Decision:
  - Rename the files to `.ts` and add types. Give GitHub's response shapes their own types, separate from the normalized `Repository` type.
  - Keep the `node:` APIs that the code uses. Bun documents support for them.
  - Keep the npm script names: Archon runs `npm run refresh`.
    - `"generate": "bun src/commands/generate.ts"`
    - `"refresh": "bun src/commands/refresh.ts"`
    - `"check": "tsc --noEmit"`
  - devDependencies: `typescript` and `@types/bun`, installed with `bun add -d`. Commit `bun.lock`.
  - Add `node_modules/` to `.gitignore`.
  - Strict `tsconfig.json` suited to Bun (`noEmit`, `strict`, `module`/`moduleResolution` for a bundler, and `allowImportingTsExtensions` if imports keep extensions).
  - `SETUP.md`: Bun is required instead of Node.js. Run `bun install` once for the type-check tools. Show `bun run generate`, `bun run refresh` and `bun run check`, mention that `npm run` also works, and drop the pnpm and direct Node examples.
- Footprint: `src/**`, `package.json`, `tsconfig.json`, `bun.lock`, `.gitignore`, `SETUP.md`.

## 3. Add tests for the code that has no side effects

- Status: integrated
- Times: started 00:44, integrated 00:48 2026-12-01 (implementer run about 4 minutes for the whole chain)
- Depends on: 2
- Skill: `implement`.
- Decision:
  - Use `bun test`, with `"test": "bun test"` in `package.json`.
  - Put each test file beside its source as `*.test.ts`.
  - Cover:
    - `createReadme`: personal account first, organizations in the order given, `> No repositories.`, the archived, private and internal markers, missing descriptions.
    - `normalizeRepository`: the visibility fallback from `private`, and errors that name the missing fields.
    - `compareRepositories`.
    - `getNextPageUrl`: no header, a header with a next link, and one without.
  - Derive expected values from the README format, not from reading the implementation.
  - Do not add test-only exports or parameters.
  - `SETUP.md`: mention `bun test`.
- Footprint: `src/**/*.test.ts`, `package.json`, `SETUP.md`.

## Checks

- `bun run check` and `bun test`, once those exist.
- `bun run generate`: the output must match the current `README.md` except for real changes on GitHub. Restore `README.md` afterwards.
- Do not run `refresh` against the real remote.

## Result

- Commits: fc02c10 (item 1), 50eb8b4 (item 2), 5ec5b49 and 47d66fd (item 3 and a review fix), d30a24e (review fixes).
- Measurements: implementer Sonnet, no restarts, stalls, or takeovers. The Opus review found 0 blocking, 0 major, 3 minor, and 2 nits. Three were fixed in 2 rounds on Sonnet, and none escalated. The first run of the required checks passed.
- Left open: `fetchAll` casts page items without checking them (unchanged from the old code), and some test lines are longer than 80 columns (the project has no formatter).
