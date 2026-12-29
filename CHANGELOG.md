# Changelog

What changed in each version, for people who run or develop WebTrak. The format is [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), the numbers are [Semantic Versioning](https://semver.org/). Both repositories release together with the same number. What employees read is the "What's new" note in the website.

## [Unreleased]

### Added and changed

- People of a client get their project's space without the sidebar, with their own short Settings and help.
- *Clients* has a tab *People*, where HR and Admin invite people of a client and allocate them to projects.
- In a space with client access, a comment or file says whether the client can read it. It starts as team only.
- Administrators can delete a space in its settings, after typing its key. A page that is open on a deleted space says so.
- The Spaces pre-merge check wants the ticket in the pull request's title and in its description, and names the ticket that doesn't exist. Off until a repository switches it on; the guide is in the documentation.

### Fixed

- A portal role that HR or Admin changed under *People*, *Access* no longer goes back to the old one. The fix is in the backend.

## [2.3.0] - 2026-12-29

### Added and changed

- Project spaces: sprints and, apart from them, a backlog, with estimates and reports. Both count their overdue tickets. Boards change by themselves when a colleague moves or edits a ticket, and show who is here.
- Spaces are calmer to look at and quicker to use: one toolbar with people's faces, adding a ticket right in its column, cards that glide to their place, and settings in three parts.
- A round logo for a space, placed with a pencil and a cropper, with room for a wide logo as a whole.
- A project links to its space, in *My allocations* and beside the project.
- Your own name in a space says "(You)": in the people list, tickets, comments, history, reports and filters, and on your card.
- A new sign-in page, in light and dark and on a phone.

### Fixed

- Files can be dropped on a ticket. A file that can't be added is named with the reason before it is sent.
- A card dropped at the very top of a column stays there.
- A failed sign-in without a known reason says what to do next.

## [2.2.0] - 2026-12-29

### Added and changed

- Project spaces: a logo for each space, and icons for priorities, statuses and work types from a picker with search. The Spaces page compares ticket counts, and administrators of WebTrak can look after every space.
- A pencil on your own profile picture: choose, crop and save a new one without opening the whole form.
- A pull request check for teams that use a space: `.github/workflows/spaces.yml` asks WebTrak whether the ticket in the description exists. Off until it is configured.
- Project spaces, first part: a page for each project's team with boards, tickets, filters, people and settings. Cards move by dragging or from their menu. Hidden until the backend switches it on with `SPACES_FOR`.
- A photo or the initials left of every person's name, the same on every page. One click shows who it is, with their job title, department and a button to write to them.
- A Jira card for every pull request: the title names it, and it has to be on *In Progress*. The workflow CDD moves a release from `develop` to `uat`, `prod` and `main` after a scorecard, and the cards follow by themselves.
- Important changes need a person's approval: settings, sign-in, packages and the checks. A comment on the pull request says what, why, who and how, and the scorecard asks again before a release.
- The Jira pre-merge check also wants the card's number in the branch name, the same one as in the title. A push of a branch without it stops, and shows how to rename it.
- CDD starts only after CI on `develop` is green. A red CI moves no card.
- Avenir Next on every page, where the device has it (every Mac, iPhone and iPad), else Inter. Its files are not in this public repository: it is a paid font.
- Only members of the organization can push. The check before a push asks GitHub, and says how to get access.
- Documentation for contributing, pull requests, CI, changing the backend, the security policy, secure coding and data protection, with links in the developer portal.

### Fixed

- Highlights around a person's picture are round again, and text in a space is easier to read.
- The list under "Acting as" opened behind the account menu, so no role could be chosen. Lists now open above every menu and window.
- When someone is busy in the chosen dates, the allocate form says from which day there is room, or that an allocation without an end date is in the way.

## [2.1.0] - 2026-12-28

### Added and changed

- Checks before every push, the same in PyCharm, IntelliJ, WebStorm, VS Code, Cursor and a terminal: types, lint, tests, passwords and keys. When one fails, nothing leaves the computer. `pnpm install` switches them on, and nothing extra has to be installed.
- `pre-commit` is optional now, for checks on each commit.

## [2.0.0] - 2026-12-28

WebTrak 2.0. The first version with a number; what came before is only in the Git history.

### Added and changed

- The whole website has one new look, in light and dark, on phones and desktops, with one menu and a search.
- A home page with charts to explore: leave for the year, hours, allocations and what needs attention.
- Allocations with a timeline, talent pool windows and a panel for each person.
- Timesheets a manager can correct with a reason, and clearer steps from submitting to approving.
- Chat with formatting, mentions and shortcuts. A developer portal at `/developers`.
- Settings for celebrations in Google Chat and for each person's Google account.
- Pulse has one switch for all branches: `src/constants/pulseFeature.ts`.

### Security

- Every page sends security headers: which sources it may load, no framing by other sites, HTTPS only, no guessing of file types.
- The container runs without administrator rights and without npm.
- Checks for every push and pull request: types, lint, tests, a real browser, passwords and keys, packages, CodeQL, container settings and the container itself.
- Dependabot suggests newer packages every week.
- The desktop app's offline page only opens web addresses.
- Server addresses and operating instructions are no longer in this public repository.

### Documentation

- New: `SECURITY.md`, `CONTRIBUTING.md`, `LICENSE` and this file. The README is about this repository again.
- The numbered design documents live only in the backend repository now. The website's own decisions are in `docs/design/DECISIONS.md`.
