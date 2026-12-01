# GitHub repository inventory

This script generates a repository inventory in `README.md` containing:

- Repositories owned by your personal GitHub account.
- Repositories owned by organizations where you are an owner.
- Public, private, and internal repositories.
- Repository names, owners, descriptions, archive states, visibility
  settings, and URLs.
- Organizations without repositories, shown with `No repositories.`

[Bun](https://bun.sh/) is required. The code is TypeScript that Bun runs
directly, so there is no build step. Run `bun install` once to install the
type-check tools; running the commands does not need it.

## 1. Log in to the GitHub CLI

The commands get a token from the [GitHub CLI](https://cli.github.com/) login,
so no token file is needed. Log in once:

```bash
gh auth login
```

The default login scopes include `repo` and `read:org`. The `repo` scope is
required to read private repositories. The `read:org` scope is required to
read organization memberships and identify organizations where your role is
owner/admin. To check the scopes, run `gh auth status`.

## 2. Refresh the published list

To regenerate `README.md`, commit it, and push it in one step, run:

```bash
bun run refresh
```

The command:

- Refuses to run when the current branch is not `master`, the working tree
  has uncommitted changes, or `master` has unpushed commits.
- Pulls with `git pull --ff-only` before generating, so runs from several
  machines do not conflict.
- Commits only `README.md` and pushes it. When `README.md` is unchanged, it
  makes no commit and no push.
- Prints a plain line to stderr as each slow step starts or finishes, such as
  the git steps and the GitHub loading progress.
- Exits with a non-zero status on any failure.

`npm run refresh` works too.

## 3. Generate without committing

To regenerate `README.md` without committing, run:

```bash
bun run generate
```

`npm run generate` works too.

The command prints the GitHub loading progress to stderr, one plain line per
step.

The command sends only `GET` requests to GitHub. It follows every pagination
page and includes archived repositories. The personal account appears first,
followed by organizations sorted by name. Repositories are sorted by name
within each owner. Every organization where your role is owner/admin is
listed, including organizations that do not have any repositories.

## 4. Type-check and test

After `bun install`, run the type check and the tests:

```bash
bun run check
```

```bash
bun test
```

The tests cover the code without side effects: README formatting,
repository data normalization and sorting, and pagination links. They live
in `test/`, whose folders mirror `src/`.

## Output markers

Repository entries use these markers:

- `A`: archived
- `P`: private
- `I`: internal

Public, active repositories do not have a marker.
