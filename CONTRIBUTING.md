# Contributing

How a change gets into WebTrak's website. The rules for the code itself are in [AGENTS.md](AGENTS.md), for people and AI tools alike.

> **This repository is public.** No real names, customer data, server addresses, secrets or screenshots of real records, anywhere.

The long version is in the developer documentation, after you sign in to WebTrak: **Help & guide → Documentation → Contributing**. It shows each step, a good pull request and what to do when a check is red.

## Who can work here

Members of the organization [gowebknot](https://github.com/gowebknot). No access yet? Ask your manager who gives it, and write to that person with your name, your GitHub name, the repository and the reason. Then sign in once with [GitHub's tool](https://cli.github.com): `gh auth login`. The check before a push uses it to see who you are.

## Set up once

```bash
pnpm install
```

```bash
cp .env.example .env.local
```

`pnpm install` also makes Git check every push first, in PyCharm, IntelliJ, WebStorm, VS Code, Cursor and a terminal. If a check fails, nothing leaves your computer. Don't skip it with `--no-verify`.

Ask a teammate for the values in the settings file. Never commit it. The backend has to run on port 8080: see its README.

## Make a change

1. Take a Jira card and move it to **In Progress**. Branch from `develop`. **The name has to hold the card's number**, otherwise the push stops: `feat/WEBTRAK-12-…` for something new, `fix/…` for a repair, `docs/…` or `ci/…`.
2. Keep it small. One topic for each pull request is easier to review and to undo.
3. Write a test that fails without your change.
4. Add a line under **Unreleased** in [CHANGELOG.md](CHANGELOG.md) if people or developers notice it. If employees see it, also add an entry at the top of `src/constants/releaseNotes.ts`.
5. Check it:

```bash
pnpm check
```

```bash
pnpm build
```

6. Push. The last line says **Push accepted** with the link to open a pull request.
7. Open the pull request **into `develop`**. GitHub suggests `main`: change that. The title starts with the same card as the branch: `WEBTRAK-12: what changes`.
8. Merge with **Squash and merge** when **All checks passed**, **Jira pre-merge check** and **Human approval** are green and a code owner has approved.

Does the change touch what the API sends or takes? Then the backend (`webtrak1.0`) needs a change too. Name both pull requests in each other.

## Commit messages

Start with the kind of change, then say what it does: `feat:`, `fix:`, `docs:`, `test:`, `ci:`, `chore:`. For example `fix: keep half-day leave when a request is edited`.

## Branches

`develop` → `uat` → `prod` → `main`. Changes only move in this direction, never with a force push. After a release all four hold the same version. Other branches are deleted after their merge.

## Make a release

Both repositories always get the same number, as in [Semantic Versioning](https://semver.org/):

| Number | Raise it when |
| --- | --- |
| 2.0.**1** | Only repairs |
| 2.**1**.0 | Something new, and everything old still works |
| **3**.0.0 | Something that used to work has to be changed by others, such as an API |

1. In a pull request into `develop`: raise the number in `package.json`, and in `CHANGELOG.md` turn **Unreleased** into `## [2.1.0] - 2027-01-31` with a new, empty **Unreleased** above it.
2. Check it: `python3 ci/version.py`. The pull request checks do the same.
3. *Actions → CDD → Run workflow*: `uat`, try it there, then `prod`, then `main`. A scorecard decides whether it may go on.
4. Tag the commit in `prod`:

```bash
git tag -a v2.1.0 -m "WebTrak 2.1.0" origin/prod
```

```bash
git push origin v2.1.0
```

The workflow **Release** refuses a tag with another number, outside `prod` or without green checks. Otherwise it creates the release on GitHub, with the text of the changelog and the list of all packages inside. A tag is never moved: a mistake gets the next number.

## Security

Found a hole? Don't open an issue. [SECURITY.md](SECURITY.md) says how to tell us.
