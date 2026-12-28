# Design decisions of the website

Why the website looks and works the way it does, with what was rejected. Decisions about the whole system (ADR-001 and up) are in the backend repository, `docs/design/09-decision-records.md`.

## WEB-001 — One token source and layered component styles

**Context.** Four complete themes were loaded on top of each other (`globals.css`, `workspace.css`, `identity.css`,
`calm.css`), each redefining the same variables and shared classes. They were unlayered, so they beat Tailwind utilities,
which led to `!important` and to 1,300 raw palette classes in components that ignored the tokens.

**Decision.** `src/styles/tokens.css` is the only place with raw values. Shared anatomy lives in
`src/styles/components.css` inside `@layer components`; feature motion in `src/styles/features.css`. Status colours are
semantic (`success`, `warning`, `danger`, `info`) and switch theme by themselves.

**Alternatives.** A fifth override file (cheaper now, worse each time). A component library swap (a migration with no gain
for people using the product).

**Consequences.** + A utility on an element always wins; dark mode needs no second class; a new colour is one edit.
− Old class names from the removed sheets do nothing now; use the parts in `DESIGN_SYSTEM.md`.

## WEB-002 — Brand blue `#2563EB` for the workspace

**Context.** The interface used `#3A56D4`, documented as fixed. The brief for the redesign specifies `#2563EB`.

**Decision.** Follow the brief. The value is one token (`--wt-brand` and its hover, active and soft steps). The logo and
the companion keep their own colours.

**Consequences.** + White text on it has 5.2:1 contrast. − Pictures and generated documentation made earlier still show the
old blue until they are made again.

## WEB-003 — Screens follow archetypes chosen by purpose

**Context.** Most pages were the same grid of cards, whatever the person came to do.

**Decision.** Nine archetypes (command centre, data workspace, approval inbox, record detail, master and detail, form,
report, calendar, settings), each with fixed parts. A page picks one by the job it serves (`DESIGN_SYSTEM.md`).

**Alternatives.** One flexible dashboard template (what we had). Free design per page (drifts within months).

**Consequences.** + Pages with the same job work the same way. − A page that mixes two jobs needs tabs or a side panel.

## WEB-004 — Role switch and account in the header, navigation only in the sidebar

**Context.** The sidebar held navigation, a role switch, an account card and a large collapse button, so on a laptop fewer
than half of the pages were in view.

**Decision.** The sidebar only navigates. Account, theme, the "Acting as" role and signing out sit in the header menu.
Notification links still use the account's true roles, not the acting role (BUG_ID_333).

**Consequences.** + More pages in view; the acting role is always written beside the name on wide screens. − Below 1280px
the role shows only inside the menu.
