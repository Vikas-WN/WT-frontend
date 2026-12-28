# The Home page and its cards

As of 28 Dec 2026. Website only; the backend has no part in the layout. The same file is in `../webtrak1.0/docs/`.

Home answers one question: what needs me today? From top to bottom it shows:

1. **A summary line** with the date and what is waiting.
2. **Key figures**: hours this week, leave left, next holiday and projects; approvers also see what waits for them and who
   is out. Each opens the page behind it.
3. **Needs you**: a list of things to act on, each with one button that opens the right page. It is not a card, so it can't be hidden or moved.
4. **The cards**, in the person's own order.

## Files

| Piece | File |
| --- | --- |
| Page | `src/components/dashboard/home/HomePageClient.tsx` |
| Key figures | `HomeFigures.tsx`, built on `SummaryStrip` |
| My week, Where my time went | `src/hooks/dashboard/useHomeTime.ts`, `useHomeWeek.ts`, `home/week/` |
| My leave | `src/utils/home/leaveYear.ts` (rules, with tests), `src/hooks/dashboard/useHomeLeaveSummary.ts`, `home/leave-card/` |
| Coming up | `src/hooks/dashboard/useHomeComingUp.ts`, `ComingUpCard.tsx` |
| What needs you | `src/hooks/dashboard/useHomeAttention.ts`, `AttentionList.tsx` |
| Data for the page | `src/hooks/dashboard/useHomeData.ts` |
| Card names, order and default sizes | `src/constants/homeWidgets.ts` |
| Who sees a card, and when it is empty | `src/components/dashboard/home/homeWidgets.tsx` |
| Grid, and the frame with the edit buttons | `HomeWidgetGrid.tsx`, `DashboardWidgetFrame.tsx` |
| Saved order, size and hidden cards | `src/hooks/dashboard/useHomeDashboardLayout.ts` |

## The cards

| Card | Who has it |
| --- | --- |
| Pending approvals, Who's out | People who approve requests |
| Who's where today | Roles that see everyone |
| My week, Coming up, My leave, Where my time went, News and events, My projects, My learning, Upcoming holidays, Celebrations, Employee handbook | Everyone |

A card with nothing to show is left out of the page, but stays visible while customizing. "My week" and "My leave" always show.
The rule decides only what is drawn. The backend decides what each person may read.

**Add a card:** its id, title and place in `src/constants/homeWidgets.ts`, and an entry in `homeWidgets.tsx`. Layouts
people saved earlier keep working: a new card goes right after the card that comes before it in the default order.

**Where the numbers come from:** only from what the API already gives this person; nothing new is asked of the backend.

- *My week* counts submitted and approved hours, and shows drafts apart. The usual hours leave out weekends, holidays, leave
  and days before joining, with the same rules as Time logs.
- *My leave* shows total, used and available days of this calendar year, in a ring and per type. The backend counts them
  (`/profile/balances`); the split of used days per type is worked out from the policy (the first 11 days earned are Primary), and
  left out when it doesn't add up. Used is approved leave up to the end of this month. When leave was earned but no balance was
  ever recorded, available shows a dash and a note instead of 0; HR and Admin get a link to add it.
- *Where my time went* covers this week and the four before it. It reads the latest 200 entries, so for someone with more
  the period starts later; the card says from which day.
- *Coming up* joins rooms they booked, events they didn't decline, holidays and their own leave for the next 14 days.
- *Who's out* shows today and the next four working days.
- *Next holiday* follows the calendar in the person's profile, or the uploaded company list when that is empty.

## Analytics

The second view of Home (`?view=analytics`, with `scope` and `weeks` in the address, so it can be bookmarked).

| Level | Who | Data |
| --- | --- | --- |
| My time | Everyone | My own time logs, at most the latest 1,000 entries |
| My leave | Everyone | My own balance, and my leave requests of this calendar year |
| My team | People who approve requests | `/timelog/team/calendar`: only the people and hours on projects they manage |
| Company | HR and Admin | `/reports/utilization/weekly`: the past weeks and the next four |

- **Every chart filters the others.** Select a week, project, person, department or load; select it again, or its label at the
  top, to let go. A chart ignores its own filter, so there is always something to compare with. The rules are in
  `src/utils/analytics/crossFilter.ts`, with tests.
- The figures and the table follow the filters, and *Download CSV* holds exactly what is selected.
- Only submitted and approved hours count; drafts don't. A change compares with the same number of weeks before, up to the
  same weekday.
- *My leave* always covers the calendar year. Its figures don't follow the filters. Days taken before someone used WebTrak have
  no request, so the charts can't show them; a line says how many. Comp-off is counted apart.
- In *Company*, planned is from allocations and logged from time logs. This week has no logged share until it is over.
- Charts are in `home/analytics/`, their colours are the `--series-*` tokens. They work with the keyboard: Tab to a chart,
  the arrow keys inside a grid.

## Customizing

The button beside the page title starts it. Each card then has buttons to move it earlier or later, make it wide or
narrow, and hide it. Dragging with a mouse does the same as the move buttons; keyboard and touch use the buttons. The
card itself can't be clicked meanwhile. "Add widget" brings back hidden cards, and "Reset layout" restores the start.

The layout is saved in this browser only (`localStorage`, key `wt-home-dashboard-layout-v1`). It holds card names and
sizes, no personal data. It doesn't follow someone to another device: that would need a table, a migration and an
endpoint for a small preference.

## Layout

The grid has one, two or three columns by the width of the page area, not of the window, so it also fits when the
sidebar is open. A wide card takes two columns.
