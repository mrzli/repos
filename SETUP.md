# GitHub repository inventory

This script generates a repository inventory in `README.md` containing:

- Repositories owned by your personal GitHub account.
- Repositories owned by organizations where you are an owner.
- Public, private, and internal repositories.
- Repository names, owners, descriptions, archive states, visibility
  settings, and URLs.
- Organizations without repositories, shown with `No repositories.`

## 1. Log in to the GitHub CLI

The scripts get a token from the [GitHub CLI](https://cli.github.com/) login,
so no token file is needed. Log in once:

```bash
gh auth login
```

The default login scopes include `repo` and `read:org`. The `repo` scope is
required to read private repositories. The `read:org` scope is required to
read organization memberships and identify organizations where your role is
owner/admin. To check the scopes, run `gh auth status`.

## 2. Run the script

Node.js 18 or newer is required. No dependency installation or build step is
required.

Generate `README.md` using any package runner:

```bash
npm run generate
```

```bash
pnpm run generate
```

```bash
bun run generate
```

You can also run the script directly with Node.js:

```bash
node scripts/generate-repos.mjs
```

The script sends only `GET` requests to GitHub. It follows every pagination
page and includes archived repositories. The personal account appears first,
followed by organizations sorted by name. Repositories are sorted by name
within each owner. Every organization where your role is owner/admin is
listed, including organizations that do not have any repositories.

## Output markers

Repository entries use these markers:

- `A`: archived
- `P`: private
- `I`: internal

Public, active repositories do not have a marker.
