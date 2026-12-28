# Design system

How WebTrak looks and behaves, and which part to use. The brief is in
[WORKSPACE_TRANSFORMATION.md](WORKSPACE_TRANSFORMATION.md).

## Where things live
| File | Holds |
| --- | --- |
| `src/styles/tokens.css` | Every colour, size and duration, for light, dark, compact and touch. The only place a raw value belongs |
| `src/app/globals.css` | Tailwind, the mapping from tokens to utilities, element defaults |
| `src/styles/components.css` | Shared page anatomy, in a cascade layer: a utility on an element always wins, so nothing needs `!important` |
| `src/styles/features.css` | Motion and drawings that belong to one feature (time log, leave, celebrations, seasons) |
| `src/components/ui/` | Primitives: button, input, select, tabs, table, menu, tooltip, popover, dialog |
| `src/components/dashboard/ui/` | WebTrak's own parts, built from the primitives |

## Colour
Blue means "you can act on this" or "you are here", and nothing else. Status colours only carry status, always with a word.

| Use | Utilities |
| --- | --- |
| Canvas, pane, inset, hover | `bg-wt-page-bg`, `bg-wt-surface-1`, `bg-wt-surface-2`, `bg-wt-surface-3` |
| Text: normal, secondary, icons and placeholders | `text-wt-text`, `text-wt-text-muted`, `text-wt-text-faint` |
| Lines: dividers, control edges | `border-wt-border`, `border-wt-border-md` |
| Action | `bg-wt-brand` with `text-wt-brand-text`; quiet `bg-wt-brand-soft` with `text-wt-brand` |
| Status: `success`, `warning`, `danger`, `info` | text `text-wt-X`, fill `bg-wt-X-soft`, edge `border-wt-X-line`, dots and bars `bg-wt-X-solid` |

Never put text on a `-solid` fill, use `text-wt-text-faint` for words people need, or add a `dark:` colour: tokens switch
themselves. No raw palette classes (`amber-500`, `slate-200`) and no hex in components.

Dark mode is true black: canvas, panes, sidebar and header share `#000000`, so **the border tells panes apart, not the
fill**. Give anything that needs an edge a `border-wt-border`; use `surface-2` and `surface-3` for insets and hover.

## Brand
`WebTrakMark` is the logo as a vector, in the three `--wt-mark-*` blues; `WebTrakBrand` adds the name. No box around it,
no bitmap, no other colours. The sidebar and header share `.wt-header-row` (56px), so their bottom line is one line.

## Type
Avenir Next where the device has it (every Mac, iPhone and iPad), else Inter. Avenir Next is a paid font, so its files never go into this public repository. `text-2xs` 11, `text-xs` 12, `text-sm` 13 (reading size), `text-base` 14, `text-lg` 16, `text-xl` 18, `text-2xl` 22
(page title). Weights 400, 500, 600. No capitals-only labels, no letter spacing. Numbers in columns get `tabular-nums`.

## Size, shape, depth, motion
- Controls are `h-[var(--wt-control)]` (34px), small ones `--wt-control-sm` (28px); on touch screens the tokens grow by
  themselves. Rows are `--wt-row` (44px).
- Corners: 4px small, 6px controls, 8px panes and dialogs. Full circles only for avatars and dots.
- Panes have a border and no shadow. Shadows are for things that float: menus, dialogs, panels.
- Motion lasts 120–200ms and explains a change. Nothing lifts on hover or slides in one by one. Reduced motion is respected.
- Spacing steps: 4, 8, 12, 16, 24. Sections are 16px apart (`space-y-4`).

## Page anatomy
`DashboardPageShell` → `PageHero` (title, one plain sentence, page actions) → optional `SummaryStrip` → the work.

One heading per page. One primary button per view. Content starts high on the page: no banner, no welcome text, no
decorative icon beside a title. **Never a box in a box**: inside a pane, group with a heading and a hairline.

## Pick the archetype that fits the job
| The person comes to… | Archetype | Built from |
| --- | --- | --- |
| see what needs them now | Command centre | Dense list of things to do, then figures, then news |
| find and handle many records | Data workspace | `wt-list-workspace`: `ListToolbar` + `DataTable` or `WtTable` + `ListPagination` |
| decide on requests | Approval inbox | Table or list with context beside each request, and the decision in the row |
| read one record | Record detail | Identity header, tabs, `DetailList` sections, `ActivityTimeline` |
| scan and open one by one | Master and detail | List left, record right; one column on a phone |
| fill something in | Form | `FormSection` groups in `wt-form-split`, `FormActionBar`; beside it only what helps to decide |
| understand a trend | Report | Filters, `SummaryStrip`, one chart that answers the question, the table behind it |
| see time | Calendar or timeline | The calendar is the page; legend and filters in one line above it |
| change how things work | Settings | Section links left, rows of label, explanation, control |

## Which part to use
| Need | Part |
| --- | --- |
| Button | `Button`: `default` once per view, `outline`, `ghost`, `destructive`. Icon-only needs `aria-label` and a `Tooltip` |
| A few figures | `SummaryStrip`; a figure can filter the list below. Not a row of cards |
| Status | `WtStatusBadge`, or `Badge` with `filledBadgeClass(tone)` |
| Pages within a page | `PageTabs`. Switching a view of the same data: `SegmentedTabs` |
| Search and filters | `ListToolbar` with `SearchInput` and `ToolbarFilterSelect` |
| Facts of a record | `DetailList` |
| History | `ActivityTimeline` |
| Light task or preview beside a list | `SidePanel` |
| Yes or no | `ConfirmDialog`; say what happens, name the button after it |
| Row actions beyond two | `Menu` |
| Nothing to show | `EmptyState`: what would be here and the next step. For filters, offer to clear them |
| Loading | `SectionSkeleton` in the shape of the content; never a full-page spinner after the first load |
| Failed | `EmptyState` or an inline message with "Try again"; never a raw error |
| Result of an action | `notifySuccess` / `notifyError` |

## Tables
Text left, numbers right, actions last. First column names the record. Head sticks. Quiet row buttons (`ghost`,
`outline`), never a filled one per row. Sorting, filtering and paging stay on the server where they are today. On a phone
the row becomes a record with labelled fields, or the table scrolls sideways inside its own pane; the page never does.

## Forms
Label above the field, `*` on required ones, help under the field, the error in its place. Fields are as wide as what goes
in them. The action bar has the main action first, then Cancel. Focus goes to the first error.

## Words
Short and plain. Titles name the thing: "Leave", not "Time for yourself". A button says what it does: "Approve", "Export
CSV". Sentence case everywhere. No exclamation marks, no slogans.

## Accessibility
WCAG 2.2 AA: 4.5:1 for text, visible focus, 24px targets with a mouse and 44px with a finger, a name for every control,
colour never alone. A table row is never a button: put the link or button on the record's name.
