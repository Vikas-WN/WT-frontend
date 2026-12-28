# WebTrak UI foundation

The rules every page follows, and the shared pieces that carry them. The Pulse design brief
(`docs/PULSE_DESIGN_PROMPT.md`) is the reference for tone; this file is the reference for building.

> The look, the tokens and the choice of parts are now in [design/DESIGN_SYSTEM.md](design/DESIGN_SYSTEM.md). Where the two
> differ, that file is right. The rules for content below still hold.

## Building blocks (use these, don't hand-roll)

| Need | Use | Notes |
|---|---|---|
| Page title | the chrome title (automatic, from the route) or `PageHero` | `PageHero` when the page needs actions or a description beside the title; it replaces the chrome title. One title per page. |
| A card with a heading | `FormSection`, `PageSectionHeader`, or a plain bordered `section` | A card is for one unit of work. `PageSectionHeader` for a part of a page that needs no box. |
| A headline number or fact | `SummaryStrip` | One strip for the figures of a page. `value` is a number or a phrase; `hint` says what it is measured against ("of 12 people"). |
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

Progress per screen: [design/SCREEN_INVENTORY.md](design/SCREEN_INVENTORY.md).
