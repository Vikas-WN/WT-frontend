# WebTrak UI foundation

The rules every page follows, and the shared pieces that carry them. The Pulse design brief
(`docs/PULSE_DESIGN_PROMPT.md`) is the reference for tone; this file is the reference for building.

## The look: Calm & airy (chosen 2026-12-02)

`src/app/calm.css`, loaded last in `app/layout.tsx` (after `globals.css`, `workspace.css`, `identity.css`). Removing that
import restores the previous look. It works only through tokens and stable hooks, so every screen follows it:

- A light, quiet sidebar with a hairline edge; the active item is a soft brand pill (no navy rail, no gradient bar).
- White cards on a near-white canvas, separated by hairlines, not shadows (radius 14px). The home greeting sits on the
  canvas without a card.
- Palette from the design brief: brand `#3A56D4` light / `#7D9FDB` dark, with its surfaces and text colours.
- Table headings in sentence case, muted, one hairline; no decorative underline.
- An empty state inside a card never draws a second box (`.wt-empty-panel` inside a card is frameless).

Checked with screenshots of Home, Leave, Time logs, People, Pulse (Overview, Insights), LOP report and Holidays, light
and dark, at 1440px, and Home at 390px.

## Building blocks (use these, don't hand-roll)

| Need | Use | Notes |
|---|---|---|
| Page title | the chrome title (automatic, from the route) or `PageHero` | `PageHero` when the page needs actions or a description beside the title; it replaces the chrome title. One title per page. |
| A card with a heading | `ContentCard` with `title` (+ `description`, `icon`, `meta`, `actions`) | `meta` is one short fact beside the title: "2 of 3 chosen", "Optional", a status badge. Without `title` it is a bare surface for tables and lists. |
| A headline number or fact | `MetricCard` | `value` is a number or a node (a phrase, a pill); `hint` says what it is measured against ("of 12 people"). At most four in a row. |
| Nothing to show | `EmptyState` | `variant="panel"` when a whole section or page is empty; `variant="inline"` for one quiet line inside a card. Always say what to do next when there is something to do. |
| Status of a request or record | `RequestStatusBadge`, `EmployeeStatusBadge`, `TrainingStatusBadge` | Never show raw enums (`PENDING`, `SERVING_NOTICE`). Tones: neutral, info, warning, danger, success (`badgeTones.ts`). |
| Tables | `DataTable` / `ScrollableTable` + `ListPagination` | Tables scroll sideways inside their card on small screens. Paginate anything that can grow (10/25/50). No infinite scroll. |
| Loading | `SectionLoading` / `SectionSkeleton` | Skeletons in the shape of the content, not spinners, for anything that takes a moment. |
| Tabs | `PageTabs` (page-level), `SegmentedTabs` (a toggle inside a card) | |
| Checkbox | `Checkbox` (`components/ui/checkbox.tsx`; `TableCheckbox` in tables) | Never a native `<input type="checkbox">`. Brand fill with a bold tick in both themes; `indeterminate` for "some selected"; wrap in a `<label>` for a bigger target (toggles once). |

## Rules

1. **One primary task per screen.** Lead with what the person came to do; put configuration and detail behind tabs, folds or a side pane.
2. **Speak in the domain, not in statistics.** Ratings are names ("Meets Expectations"), not digits. Spread is "Tightly grouped", not "std. dev. 0.12". Counts read as sentences: "1 review", "3 people", never "1 reviews".
3. **Say what a number is measured against.** "4 of 12", "needs 4.0 or more", "oldest 6 days". A bare number is a question, not an answer.
4. **Be honest about small samples.** Don't draw a distribution, percentile or trend from one or two data points; say it is an early read.
5. **Size empty states to the gap.** A missing list inside a card is an inline line, not a full panel.
6. **Dates** follow the API contract: `dd/mm/yyyy` in data; display as "25 Dec 2026" or "Fri, 25 Dec" where space allows.
7. **No walls of cards.** Group with whitespace and headings; a card is for a unit of work, not for every paragraph.
8. **Charts draw at their real width** with a fixed height (`useElementWidth`), so they never grow taller or their text larger on wide screens.
9. **Every screen has its states:** loading, empty, error (with retry), read-only and locked where they apply.
10. **Accessibility:** everything keyboard-reachable with a visible focus ring; status never by colour alone; WCAG AA contrast in both themes.

## Open decision

- **Label casing.** `MetricCard` and `formatUILabel` title-case every word ("Typical Result"), while Pulse and newer screens use sentence case ("Typical result"). Pick one before the batches below, then apply it everywhere.

## Redesign batches

Each batch is reviewed in the browser before the next starts.

| # | Module | Routes |
|---|---|---|
| 0 | Foundation | this file; `ContentCard`, `MetricCard`, `EmptyState` extended; Pulse Work & wins moved onto them |
| 1 | Pulse | `pulse`: done, awaiting review in the browser (all tabs; see the Pulse UX notes) |
| 2 | Time off | done (2026-12-02), awaiting review: `leave` (one balance card in the side column replaces the 2x2 icon tiles and the four-column year strip; Loss-of-Pay notice built from the numbers; sentence-case tabs and labels; the requests date filter reads "Showing [from] to [to]"), `leave/team` and `comp-off/team` (one filter row, search first; tabs "My team / Everyone / Balances"), `wfh` (the original two sections, "Apply for WFH" with From / To and "Who needs to know", as soft hairline panels; a summary line such as "Wed, 2 Dec 2026 · Full day"; To follows From with a note why), `whos-out` (borderless days, today in a brand circle), `annual-calendar` (sentence case, Export as a secondary button). `holiday-calendars` (admin setup) not yet reviewed. |
| 3 | Time | `timelog`, `timelog/team`, `timelog/projects`, `timelog/employees` |
| 4 | Home and me | `home`, `dashboard`, `overview`, `profile`, `settings`, `my-allocations`, `my-assets`, `policies`, `guide` |
| 5 | People | `employee`, `employee/assign-account-manager`, `employee-directory`, `employee-directory/[empId]`, `colleague/[empId]`, `skills-matrix`, `resumes`, `referral` |
| 6 | Work | `allocation`, `allocation/talent-pool`, `allocation-extension`, `clients`, `masters`, `uploads` |
| 7 | Reports | `reports/attrition`, `reports/bench`, `reports/bgv-dashboard`, `reports/compliance`, `reports/engagement`, `reports/heatmap`, `reports/leave-year`, `reports/lop`, `reports/skills`, `reports/utilization`, `reports/workforce` |
| 8 | Learning | `learning-development` and its 10 sub-pages |
| 9 | Lifecycle | `onboarding` flows, `background-verification`, `compliance`, `offboarding`, `exit-interview`, `exit-interview/submissions`, `exit-interview/submissions/[empId]` |
| 10 | Workplace | `announcements`, `events`, `forms`, `meeting-rooms`, `assets`, `apps`, `apps/[id]`, `chat`, `bug-reports` |
