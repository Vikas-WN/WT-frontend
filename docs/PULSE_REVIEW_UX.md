# Pulse review: UX notes

What changed in the Pulse self-review and why, plus the production switches around it.

## Self-review flow (employees; also "My Review" for managers and HR/Admin)

The review is a compact, one-item-at-a-time flow instead of long scrolling pages.

- **Header** (`employee/review/ReviewHero.tsx`): two lines, month plus autosave state, then one progress bar with what is next.
- **Stepper** (`employee/review/StepRail.tsx`): one horizontal row for the four steps. Only the current step shows its name on small screens.
- **KPIs and Webknot values** (`KpiStep.tsx`, `ValuesStep.tsx`): one screen per parameter, through `shared/ParameterScreens.tsx`. Everything under a parameter is on its screen; chips at the top show each parameter with its progress (`done/total`, a tick once complete). Previous / Next move between parameters and, past the first or last one, on to the neighbouring step ("Work & wins", "Webknot values", "Read through & submit"), so these steps have no separate navigation bar. Opening a step starts on the first parameter with something left. (This replaces the earlier one-item-at-a-time flow; `FocusItems` and `GroupedFocus` are gone.)
  - **KPIs:** a parameter's screen lists all of its KPIs, each with its own level and, at every level except Meets Expectations, a reason (50-character minimum). KPIs are grouped by their `parameter`; a KPI set with no parameters is one screen with no chips. Each parameter screen is **two columns** on desktop (`lg` and up): the KPIs being rated on the left (wider, the main task) and, on the right, a quieter "Next band · B7H — What B7H expects in <parameter>" panel listing the next band's KPIs for that parameter, which stays in view while the KPIs scroll (`NextBandParameterPanel`). Below `lg` the panel sits under the KPIs; with no next band (e.g. top band) the KPIs take the full width. A KPI with a same-named next-band KPI still shows it under its own card, and the panel does not repeat it.
  - **Webknot values:** a parameter is a theme (Extreme Ownership, Radical Honesty, ...; the theme is stored in the value's `evaluation_criteria`, see `utils/valueThemes.ts`). Each theme has **one rating and one reason box**, and the screen lists the values it covers. The answer is saved onto **every value in the theme** (`setValueTheme` in `useReviewForm.ts`), so the backend and the score still work per value and are unchanged: with unequal theme sizes a bigger theme weighs more in the values average, exactly as before. A theme counts as done only when every value in it has a rating and, except at Meets Expectations, a 50-character reason, so an older draft that only answered some values shows as unfinished until the theme is answered again. "What's left" and the progress counts treat a theme as one item (5 instead of 25).
- **Certifications** (`employee/review/CertificationPicker.tsx`, on Work & wins): every certification in the catalog in one searchable multi-select dropdown (Base UI combobox, `multiple`); several can be picked at once and show as removable chips. Each chosen certification is listed underneath with its proof link or note. **Proof is required** for every certification claimed: the box is outlined until filled, "What's left" lists the certification as "needs proof" (on Work & wins), and Submit stays disabled. Drafts still save without it; the backend's `submit_self` rejects a certification with empty proof ("Add proof for each certification: …"). Claiming certifications stays optional. `setCertifications` in `useReviewForm.ts` replaces the selection and keeps proof already typed.
- **What's left** (`SubmissionChecklist`, wired in `ReviewForm.tsx`): shown on every step except Submit (where it sits beside the form) as a collapsible panel that disappears once everything is done. Inside it (and on Submit, and in the manager review) each group with work left is its own collapsible bar: the bar shows `done/total` and what is missing, counted by kind ("24 need rating and comment · 1 needs comment"), and opens to the items by name. Groups with more than 3 items left start collapsed; finished groups are a single tick. Clicking a line opens its step, and for a KPI or value its parameter and the item itself (`GroupedFocus` `target`). The "N left · Next: …" line in the header does the same for the first missing item. Moving to another step yourself clears the request.
- **Layout (desktop):** the review uses the full card width (`max-w-5xl`); on each KPI / value card the rating dropdown and the reason box sit side by side from `md` up, stacked below that. A parameter screen with several KPIs has a header with the parameter name, its weight and its own "x of y done" bar; a single-item screen (a Webknot value theme) is titled by its card only. The stepper's "Read through & submit" shows a tick only once the review can be sent.
- **Small screens:** the stepper shows only the current step's name; parameter chips scroll sideways instead of overflowing; Previous / Next shorten their labels rather than wrapping; Submit stacks the form above the checklist. Tables in the HR/Admin panels already scroll sideways inside their card.
- **Naming:** "Company values" is now "Webknot values" everywhere users see it (steps, summary, checklist, HR submissions view, and the backend's incomplete-submission message).
- **Rating** (`employee/RatingSelect.tsx`): a dropdown (five named levels, colour dot per level) instead of five buttons. Used by the employee flow and by the manager's side-by-side review.
- **Self-review comment box (updated 2026-12-03).** In the employee's self review a reason is asked for at **every level except Meets Expectations**: Poor Performance, Below Expectations, Above Expectations and Exceptional show the comment box and it is required (50 characters); Meets Expectations shows no box and needs no comment. Applies to KPIs and Webknot value themes. A draft keeps text typed at another level (switching back brings it back); Submit drops the text kept at Meets Expectations (`_without_hidden_comments`). The manager's rule is unchanged (KPI reasons only above Meets Expectations). Rules: `selfCommentShown` / `isSelfExplained` / `SELF_COMMENT_EXEMPT_LEVEL` in `utils/pulseChecklist.ts`, `THEME_COMMENT_EXEMPT_LEVEL` in `utils/valueThemes.ts`, `SELF_COMMENT_EXEMPT_LEVEL` in `app/schemas/monthly_submission.py`. **Meets Expectations can still carry an optional comment:** a + button beside the level picker opens the box (it also stays open if text was written); the backend keeps it (nothing is stripped). The comment box is full card width below the picker.
- **Path to Promotion as a third column (2026-12-03).** From `xl` (1280px) the self-review form is three columns: the journey panel, the form, and `promotion/PathToPromotionAside.tsx` (sticky, scrolls on its own, shows `PathToPromotionPanel`). The top banner and its slide-in drawer (`PathToPromotionCard`) are used below `xl`, and on screens that aren't the form (the banner hides itself at `xl` only while the form is showing).
- **Submitted review summary (2026-12-03).** `employee/SubmissionSummary.tsx` lists each parameter (and Webknot values) as a collapsible group that starts **collapsed** (`RatingSection`), with an "x of y rated" count. Both columns show the level as a colour-coded chip (`RatingChip`: Poor rose, Below orange, Meets amber, Above lime, Top emerald). Under a KPI, "Your comment" and the manager's comment show side by side; the manager's ratings and comments appear only once the review is Awaiting HR approval or Final. Each KPI line shows two panels, You (level + comment) then Manager (level + comment).
- **Reasons need at least 50 characters** where one is required (surrounding spaces don't count). Drafts save shorter text; only Submit enforces it, in the UI (`MIN_ITEM_COMMENT`) and in the backend (`MIN_ITEM_COMMENT_LENGTH`). Under each reason box a counter shows `12/50 min` until the minimum is reached; "What's left" lists short ones as "needs a longer comment". The 1000-character maximum is unchanged. HR corrections are not held to the minimum.
- **No written self review.** The free-text "Self review" box on Review & submit is gone, and it is no longer required to submit (backend `submit_self` no longer rejects an empty one). The last step (now "Read through & submit", below) holds the reviewer picker (roles that must choose one), the "What's left" checklist while anything is missing, and the read-through. The text is also no longer shown in the employee summary, the HR submission view, KPI reports or the manager review, and HR can't edit it. The "Employee notes" tab in the manager review is now "Certifications" and only appears when the employee claimed certifications or recognition. Nothing was deleted: the database column and any text already submitted are untouched, and the API still accepts the optional `self_review_text` field, so old clients keep working.

## Read-through, last month and Continue (2026-12-02)

Designed on a canvas first (three boards: KPIs step, read-through, phone), then built here.

- **Read through & submit** (`employee/review/ReadThrough.tsx`, rendered by `SubmitStep.tsx`): everything entered, as the managers will see it: projects with who it goes to (the managers of the chosen projects, or the chosen HR/Admin reviewer), KPIs by parameter (collapsible, first open, with a "2 Above Expectations · 1 Meets Expectations" mix), Webknot themes, certifications with proof (http(s) proof is a link; empty proof says "Proof missing"), recognitions. Every line has **Edit**, which opens that step and, for a KPI or theme, the item itself (`editItem` in `ReviewForm.tsx`, reusing the "What's left" jump). Levels are names, never scores. The checklist shows above it only while something is missing.
- **Manager read-through (2026-12-03).** The manager's review ends with the same "Read through & submit" step as the employee's: `manager/team/ManagerReadThrough.tsx` and `employee/review/ReadThrough.tsx` both render `shared/ReadThroughParts.tsx` (KPIs as collapsible parameter groups, Webknot values per theme, an Edit on every line that jumps back to it). The comments box and the Send back / Submit to HR buttons now live on that step only, not under every tab.
- **Last month, per KPI** (`ExplainedRatingRow` `lastRating`, rules in `utils/pulse/lastMonth.ts`, tested in `scripts/tests/pulseLastMonth.test.mjs`): under the level picker, "Last month: Meets Expectations" until a level is chosen, then "Up from / Down from … last month" or "Same as last month". Only a review that was actually sent counts (not a draft or one sent back), matched by KPI id, so a new KPI shows nothing. Webknot themes don't show it (a theme spans several values).
- **Continue where you left off** (`ReviewSidebar.tsx`): wide screens, until the review can be sent, a button names the first thing missing and what it needs, and opens it.
- Not built from the design: the separate "Ready to send" card (the sidebar already carries Submit), and the phone layout of the read-through is just the same component stacking (rows stack below `md`); not checked on a phone yet.

## Manager review upgrades (2026-12-02)

Designed on the same canvas (boards 4 and 5), then built.

- **Team list** (`manager/team/TeamList.tsx`): status chips (All / Not started / In progress / Sent back, counts, empty ones hidden) and **longest waiting first**. The panel opens the longest-waiting review by default, so the list and the open review agree. Rules in `utils/pulse/managerCompare.ts` (`teamStatus`, `byLongestWaiting`).
- **"Same as <first name>"** on every KPI and Webknot theme (`SideBySideRow` `employeeFirstName`): copies the employee's level in one click when the manager agrees. Only the level is copied; the reason is still the manager's own (required above Meets Expectations, as before). There is deliberately no "agree with everything" button, so a review can't be rubber-stamped in one click.
- **Compare before it goes to HR** (`ComparisonSummary` in `ReviewWorkspace.tsx`, `ConfirmDialog` now takes `children`): the "Submit to HR?" confirm shows a bar of how many levels are the same / higher / lower than the employee's, and lists the ones that differ, biggest gap first. `compareRatings` ignores anything either side hasn't rated. Tested in `scripts/tests/pulseManagerCompare.test.mjs`.

## Failed loads and empty states, across Pulse (2026-12-02)

- **A failed load never looks like "nothing here".** `shared/LoadFailed.tsx` ("Couldn't load <what>" + Try again) is used by HR Overview, Approvals (list and score preview), Insights, Reports (employees, summary, history), Scoring, the manager's Team reviews and the employee's My KPI summary. Before, Approvals and Team reviews showed "Nothing submitted / waiting" when the request had failed, and the score preview vanished. The Setup lists already had a retry.
- **Manager, nothing waiting anywhere:** "You're all caught up" instead of "Nothing waiting for <month>" (which stays for the case where other months have reviews).
- **Read-through:** on `xl`+ the in-step "What's left" is hidden because the journey panel beside the form already shows it.
- **Continue card wording:** gaps are phrased as "Needs rating and comment", "Needs proof", "Pick at least one".

## Autosave safety (2026-12-02)

- **Leaving the screen saves what is pending.** Typing is saved 0.9 s after the last keystroke; switching tab or month, or hiding the page, inside that window now sends it (`flush` in `useReviewForm.ts`), directly rather than through the mutation hook, which is gone once the component unmounts. Nothing is saved as a draft after a successful submit. A failed save is sent again rather than forgotten (`lastSaved` rewinds to `confirmed`).
- **Two tabs on the same draft are protected.** Every draft response carries a `revision` (its last change to the microsecond, `_revision` in `monthly_submission_service.py`); every autosave sends the revision it started from as `expected_revision`. If someone else saved in between, the API answers **412** instead of overwriting, and the form shows "This review was changed somewhere else" with **Reload latest** (saving is paused until then, and Submit refuses). Saves from one tab go out one at a time, so a tab can't conflict with its own previous save. Clients that send no revision keep the old last-write-wins behaviour. The check and the write happen together under a row lock (`update_locked`, `SELECT … FOR UPDATE`), and the editable state is re-checked there, so two simultaneous saves, or a save racing a submit, cannot both win. (Checked on the earlier read-then-write version: with two simultaneous saves claiming the same revision, both were accepted in 39 of 40 rounds; with the lock, exactly one in 80 of 80.) Tests: `tests/test_monthly_submission_workflow.py` (5 added, two of them proving the check runs on the locked row).
- **Closing the tab:** the save sent when the page is hidden or closed uses `fetch` `keepalive` (`saveMonthlySubmissionDraft(..., { leaving: true })`; bodies over 60 KB fall back to a normal request).
- **HR reminders:** `_notify` now reports whether the notification went out. If it didn't, the cooldown claim is released and the API answers 502, so HR can retry instead of waiting 12 hours. Test added in `tests/test_pulse_follow_up.py`.
- **Approvals:** a refresh makes two requests (the month's list and the waiting-for-approval list); the month overview, which only supplies the cycle label, is fetched once per month.
- **Team list (manager):** the status badge sits on its own line so the name and "12d waiting" are never cut off.

## Next-band KPIs

Bands don't map KPI to KPI, so the self review shows no per-KPI next-band comparison. **Path to Promotion** is a card at the top of My review (every step, draft or submitted) showing current → next band; it opens the next band's KPIs in a side panel (`promotion/PathToPromotionCard.tsx`).

## Automatic nudges

5 days and 2 days before the month ends (December: 26 and 29), at 10:30 IST, the backend reminds everyone still holding that month's review up, in-app and by email. It skips an audience whose review window isn't open, and anyone reminded in the last 12 hours. The Overview waiting lists show the two dates. Backend: `pulse_auto_reminders_daily` in `app/jobs/scheduler.py`.

## Responsive layout (2026-12-03)

Every Pulse screen fits from 320px up. The rules that keep it so: a grid that gets columns only from a breakpoint also needs `grid-cols-1` (without it the implicit column grows to its widest child and pushes the page sideways); tab bars, parameter chips and button rows wrap instead of scrolling; the Insights tables use `wt-stack-table` (globals.css), which turns each row into a labelled card on phones.

## Handbook

The in-app handbook (`/guide`) has a Pulse section: wording in `content/guide/pulseChapters.ts`, screenshots (light and dark, made-up people) in `public/guide/pulse/`. It follows Pulse's visibility (`SHOW_PULSE_NAV`, now on in every environment including prod). Retake the screenshots when a Pulse screen changes noticeably.

## Approval flow

1. **Employee** submits their self review.
2. **Manager** reviews it side by side and either **submits it to HR** ("Submit to HR") or **sends it back to the employee** ("Send back to <first name>", with a comment). Submitting finalises nothing: the review is "Awaiting HR approval", not locked and not scored. HR/Admin get a notification.
3. **HR/Admin** either **approve** it (sets the final score and locks it) or **send it back to the manager** ("Send back to <manager>", comments required). HR cannot send a review straight to the employee; that is the manager's call. An approved review can also be sent back to the manager, which reopens it.
4. **After HR sends it back**, the manager sees HR's comments and their own previous ratings, filled in and editable. They either change what's needed and **submit to HR again**, or **send it back to the employee**. The employee redoes it and resubmits; it returns to the manager, who reviews and submits it to HR; HR approves.
5. **Month-wise bulk approval:** on Submissions, every review awaiting approval in the month on screen gets a checkbox; "Select all N" and "Approve selected (k)" approve them in one go (`POST /monthly-submissions/admin-review/bulk-approve`, HR/Admin only). Each is approved exactly as a single approval would be (same checks: never your own review; score, lock and notification). Any that can't be approved are reported with the reason.
6. **Reviews waiting in other months:** the Submissions tab opens on the current month, while reviews usually wait in the previous one. A banner lists every other month with reviews awaiting your approval ("November 2026 · 3"); clicking one opens that month filtered to "Awaiting HR approval".

Backend: `submit_manager_review` (SUBMIT → `MANAGER_SUBMITTED`, REJECT → employee), `submit_admin_review` (`APPROVE` or `REJECT_MANAGER` only; the old HR `REJECT`-to-employee is refused with 422), `approve_many`, all in `app/services/monthly_submission_service.py`. Frontend: `SubmissionsReviewPanel.tsx` (approval modal, selection bar, other-months banner via `utils/pulseApprovalQueue.ts`), `manager/team/ReviewWorkspace.tsx` (HR's note, "Send back to <employee>"), `constants/pulseCopy.ts`.

## Scores and employees

**Employees never see a score for a month**: no final score, no KPI or rating averages, no monthly trend. The only score an employee gets is each **six-month cycle's result** (May–Oct, Nov–Apr: the average of that cycle's monthly final scores), and only **once the cycle has ended**; until then the cycle shows "Shared after this cycle ends". Rating names (Meets Expectations, ...) stay visible.

- Enforced in the API, not just the UI: `app/domain/score_visibility.py` blanks the score fields on everything an employee gets about themselves (`/monthly-submissions/me`, `/me/history`, `/me/kpi-summary`, the draft and submit responses, and their own rows from `/monthly-submissions/user/{id}`). HR/Admin and managers viewing someone else are unaffected. Tests: `tests/test_score_visibility.py`.
- Frontend: `MyKpiSummaryPanel` renders `SummarySection` with `forEmployee` (no score tiles, no trend chart, no per-cycle score table); the monthly score blocks were removed from `SubmissionSummary` and the history list. HR's KPI Reports still use the full `SummarySection`.

## Manager review

Same shape as the employee side (`manager/team/ReviewTabs.tsx`, `manager/SideBySideRow.tsx`):

- **KPIs:** one parameter per screen (`ParameterScreens`). Every KPI is a **side-by-side comparison**: the employee's level (coloured label) and reason on the left, the manager's own level and reason on the right ("Higher / Lower than the employee" when they differ). Stacked on small screens.
- **Webknot values:** one card per theme, side by side in two columns from `lg` up on one page (`shared/ThemeCards.tsx`, no tabs; KPIs keep their one-screen-per-parameter layout), the employee's single answer for the theme beside the manager's single answer. The manager's answer is saved onto every value in the theme in the shared draft (`rateValue` / `commentValue` per value), so the backend still receives a rating and reason per value and its rules are unchanged.
- **Manager KPI comments are required only above Meets Expectations.** A manager rating a KPI Above Expectations or Exceptional must give a reason (50+ characters); at Meets Expectations or below the reason is optional (the box says so and the counter reads "optional"). Backend: `MANAGER_KPI_COMMENT_REQUIRED_ABOVE = 3` in `app/schemas/monthly_submission.py`, applied in `submit_manager_review`; frontend: the same constant in `utils/pulseChecklist.ts`. The employee's own rule is above (from Meets Expectations up); a manager's Webknot value ratings still each need a reason.
- "What's left" and the tab badges count a theme as one item; clicking a line opens its parameter or theme. Clicking a tab yourself drops the jump.
- The API now returns each value's theme on the submission (`value_details[].evaluation_criteria`, backend `ValueDetail` in `app/schemas/monthly_submission.py`), which is how the manager screen groups values.

## Insights filters (HR/Admin)

The Insights tab can be narrowed by **project**, **manager type** and **manager**; every chart, stat and table on the tab (rating distribution, comparison, departments, 12-month trend, six-month results) then covers only the matching submissions. The distribution's subtitle names the filters in effect; "Clear filters" resets them, and changing the cycle resets them too (the options differ per cycle).

- **Project:** a submission counts when the employee picked that project on it.
- **Manager:** a submission counts when it was routed to that person (one of its project managers, or the HR/Admin reviewer the employee chose).
- **Manager type** comes from the reviewer's role: Project Manager (`ROLE_MANAGER`), Delivery Manager (`ROLE_DM`), Account Manager (`ROLE_AM`), HR / Admin reviewer (`ROLE_HR` / `ROLE_ADMIN`). A submission counts when any of its reviewers is that type.
- Dropdowns only list projects, managers and types that occur in the selected cycle's window.

**How Insights is laid out** (redesigned 2026-12-02 around what a CEO and HR come to it for; `insights/InsightsParts.tsx`, rules in `utils/pulse/insightsReading.ts`, tested in `scripts/tests/insightsReading.test.mjs`):

1. **The cycle at a glance**: typical result (median as a level), promotion-ready (x of y), needs attention (below Meets) and how managers rate against self ratings. Each shows its change since the previous cycle (same filters; a second insights request for the previous cycle key), green when it moved the good way.
2. **Where people land**: one bar split by rating level, last cycle's bar underneath, then each level with its count, share and how many are promotion-ready. Percentiles from 5 results; the bell curve folds away and needs 8+ results that are not all equal.
3. **People to act on**: tabs for Promotion-ready (start the conversation), Needs attention (agree a support plan) and Big disagreements (self and manager a level or more apart). Lists are in working order.
4. **Teams**: departments (with their change since last cycle), manager calibration (In line / Kinder / Stricter; "Too few to judge" under 3 reviews) and self vs manager vs final on one scale. Every "managers rate…" sentence uses the same small-sample rule.
5. **Month by month**: the trend chart only once 3 months have approved reviews; until then a one-line note naming the months so far.
6. **Six-month results** table with PDF / Excel export.

Averages are always shown as rating levels (nearest level, as the backend's `rating_display`) with the exact figure small beside them. Under 5 results an "Early read" note shows.

Backend: `GET /monthly-submissions/insights?project_code=&manager_id=&manager_type=PM|DM|AM|HR_ADMIN`; rules in `app/domain/insights_filters.py`, applied in `PulseInsightsService.insights`, options returned as `filters`. Tests: `tests/test_pulse_insights_filters.py`. Frontend: `FilterBar` in `insights/InsightsPanel.tsx`.

## Pulse frame and pagination

- **Frame** (`shared/PulseShell.tsx`): Pulse has its own header (a gradient Pulse mark, the title, a role chip — Employee / Manager / HR · Admin — and a one-line purpose) and a pill tab bar with an icon per tab. The active screen sits directly on the page (no card around the whole tab); each screen's panels carry the structure. `PulsePanel` is the shared card style.
- **Pagination, no endless scrolling** (`shared/Pager.tsx`, a compact "11–20 of 56 ‹ ›" pager on `useClientPagination`): the Approvals queue (12), the manager's team list (12), KPI sets (14), Reports' employee list (14), Overview's waiting-on-employees and waiting-on-managers lists (8 each) and individual review windows (10). The Insights results table uses the full `ListPagination` (25/50/100). Pages reset when a search or filter changes.

## Full width, persona by persona

Pulse uses the whole screen (the app's 2000px content cap is lifted for `/dashboard/pulse` only, in `DashboardChrome.tsx`; `PulsePageClient` drops the 1440px page cap).

- **Employee (self review):** from `xl` up a sticky journey panel sits on the left (`employee/review/ReviewSidebar.tsx`): month, autosave, a progress ring, the four steps with counts, "What's left" (each line jumps to it) and Submit once everything is in. The step content uses the rest. Below `xl` the earlier header + horizontal stepper are shown instead.
- **Manager:** team list on the left, the side-by-side review on the right, now with the full width.
- **HR / CEO:** Overview first (below), then Approvals, Insights, Reports, Manager reviews, My review, Setup.
- **Admin:** Setup (review windows, KPI definitions, values, certifications, scoring).

## Overview (CEO / HR)

`admin/PulseOverview.tsx`, the first HR/Admin tab:

- **Month progress:** % submitted and % approved of everyone expected (active, onboarding and serving-notice employees), and a bar by stage: not started, in draft, sent back, with managers, awaiting HR, approved.
- **Waiting on employees / Waiting on managers:** who hasn't submitted (or must redo it), and each manager with reviews waiting, how many and the oldest in days (amber from 3, red from 7). **Remind all** sends a notification to each list (confirmed first; you never remind yourself). Backend: `GET /monthly-submissions/follow-up?month=`, `POST /monthly-submissions/follow-up/reminders` (`app/domain/pulse_follow_up.py`, `app/services/pulse_follow_up_service.py`; notification type `MONTHLY_REVIEW_REMINDER`).
- **This cycle:** top performers, people below Meets Expectations (needs attention), promotion-eligible count, and **manager calibration**: each reviewing manager's average rating next to their people's self ratings (gap = manager − self). Calibration is also a chart on Insights (`calibration` on the insights cycle report, `calibration_rows` in `pulse_insights_service.py`).

## Batch 1 redesign (2026-12-02)

- **Overview** opens with **Needs you**: reviews waiting for your approval (with "Open approvals"), managers with reviews waiting 7+ days, and people who haven't started or were sent back. Then the month's progress as "x of y" (not bare percentages). Waiting lists have a per-person **Nudge** and show when each person was last reminded; Nudge and "Remind all" respect the backend's 12-hour cooldown ("Remind 3 of 5" when some were reminded recently). Reminders say they go in-app **and by email**. The cycle section shows levels, not digits, and calibration verdicts (In line / Kinder / Stricter; "Too few to judge" under 3 reviews). Helpers: `utils/pulse/reminders.ts` (tested).
- **Approvals:** a review you may not approve (your own, or one you reviewed as its manager, which the backend refuses) has a lock instead of a checkbox, isn't counted in "waiting for your approval", and its Approve button is off with the reason (`approvalBlock` in `utils/pulseApprovalQueue.ts`). Rows awaiting approval show how long they've waited (amber from 3 days, red from 7). Scores show as levels. **Fixed:** the Activity tab misread API datetimes (dd/mm/yyyy) as month/day and sorted them as text; they are now parsed as business time and shown as "02 Dec 2026, 13:00".
- **Reports:** the per-item table shows levels and the gap in words ("Lower by half a level (−0.50)"), biggest disagreements first; "Cycles" is now "Months" (it always counted months). History rows use the shared status pill and show the final score as a level.
- **Manager reviews:** each team member shows how long their review has waited on you.
- **Setup:** unchanged in behaviour; Certifications and Scoring sit in the shared card.

## Recognitions

On Work & wins, recognitions are a multi-select of **Spot Award, MVP, Super Squad, Employee of the Year** (`employee/review/RecognitionPicker.tsx`, `constants/pulseRecognitions.ts`). **People only select them; nothing else is asked** (decided 2026-12-02: no "what was it for" note). The API's optional `note` is sent empty; a note saved on an older review is kept and still shown to the manager and HR. Each one picked counts once toward the recognition bonus (the backend sets `recognitions_count` from the list; a client sending only a count keeps working). HR, the manager and reports show the names. Backend: `RECOGNITION_TYPES`, `RecognitionClaimInput` in `app/schemas/monthly_submission.py`. Tests: `tests/test_pulse_recognitions.py`.

## Exports

Every Pulse export is a branded **PDF** (Webknot logo and name on each page, "Confidential" footer, page numbers, landscape tables) or **Excel** (a Webknot title block on each sheet; the free SheetJS build can't embed the logo image). Overview, Insights (results, departments, calibration) and an employee's KPI report each have PDF / Excel buttons. Code: `utils/pulse/pulseExport.ts`, `admin/ExportButtons.tsx`; the logo comes only from the bundled `/webtrak-logo.png` (`utils/brandLogo.ts`). Spreadsheet cells that start with `= + - @` are kept as text.

## HR/Admin screens (workspace style)

HR/Admin's Pulse has six tabs: **Approvals · Insights · Reports · Manager reviews · My review · Setup**. Older `?tab=kpis|values|certifications|portal|scoring` links open the matching Setup section; `?tab=submissions` still opens Approvals.

- **Approvals** (`admin/ApprovalWorkspace.tsx`): month picker (months with reviews waiting for you have a dot) and a banner for other months with reviews awaiting approval; a one-line month strip (finalised x of y, awaiting your approval, with managers, sent back, average score); then a **queue on the left** (`admin/SubmissionQueue.tsx`: search, status chips, checkboxes + "Approve N" for bulk approval) and the **selected review on the right** (`admin/SubmissionDetail.tsx`). No modal: the first review awaiting approval opens by default, and after a decision the next one does.
- **The review pane**: header (person, status, Submitted → Manager → Final, manager's summary, HR's last note), the score it would get if approved (KPIs, values, brownie points, total), and tabs: **Ratings** (`admin/RatingsComparison.tsx`: KPIs by parameter, Webknot values by theme, employee and manager side by side with their reasons, "Higher/Lower" tags, per-section averages, "Only show differences"), **Work & certifications** (projects, recognitions, certifications with proof; only http(s) proofs become links), **Activity** (submitted, manager decision, HR decisions and corrections, in order). A decision bar is pinned at the bottom: comments for the manager, Approve, Send back to <manager>, and "Approval options" (tech showcase, score override). An approved review shows only "Reopen…". "Correct" opens HR's correction form in place.
- **Reports** opens a review in the same pane, slid in from the right (`admin/SubmissionReviewSheet.tsx`).
- **Setup** (`admin/PulseSetupPanel.tsx`): a side menu with Review windows, KPI definitions, Webknot values, Certifications and Scoring (`?section=`).
  - *Review windows*: Everyone / Employees / Managers as rows (status, open/close times, Open now / Close now / Schedule), then individual windows.
  - *KPI definitions*: KPI sets (designation × band × department) listed on the left with their total weight (green at 100%, amber under, red over); the selected set on the right, by parameter, with "Add KPI here" and "Edit set". Sets over 100% are listed at the top and open on click.
  - *Webknot values*: one card per theme with its values; "Add" on a card pre-fills the theme. The value form calls the field "Theme" (it is stored as `evaluation_criteria`).

The comparison logic is pure and tested: `utils/ratingsComparison.ts`, `scripts/tests/ratingsComparison.test.mjs`.

## Production switches

Set `NEXT_PUBLIC_APP_ENV=production` on the production deployment only (build-time):

- hides the **Pulse** entry in the sidebar, and
- hides the header search and the Cmd/Ctrl+K command palette.

Flags live in `src/constants/featureFlags.ts`. `NODE_ENV` cannot be used because it is `production` on develop and UAT builds too. The `/dashboard/pulse` route itself is not blocked.

## Insights: performance by band, and comment bars (2026-12-03)

- **Performance by band** (`insights/BandPerformance.tsx`). "All bands" lists every band with its headcount and share at each rating level, plus the share at Meets Expectations or higher. Picking a band shows the same as a headline and five rows, with that band's own histogram and bell curve. It follows the page's cycle and filters. The API adds `cycle.bands` and `employees[].band`; bands are ordered B6L, B6M, B6H, B7L… (`app/domain/band_order.py`). The Excel/PDF results export has a Band column.
- **By department** (`insights/DepartmentBreakdown.tsx`, `Departments` in `InsightsParts.tsx`). Each department is a drop-down (starts folded) showing its average level; open it for its bands (same order as the band list, "No band" last), and open a band for its people with Self, Manager and Result as coloured level pills, best result first. Grouping is done in `bandsInDepartment` / `peopleInDepartment` (`utils/pulse/insightsReading.ts`); people without a department sit under "Unassigned", as the backend names them. The card now spans the full width.
- **Comment bars no longer float.** The manager review and HR decision bars sit at the end of the review instead of sticking to the bottom of the window.
- **Overview scores are named (2026-12-03).** "Top performers" and "Needs attention" show the chosen month's final score (the figure Approvals shows) with "Cycle average x.xx · n months" under it; ranking and the attention rule still use the cycle average. The cycle follows the month picker. The export has both columns. The API adds `employees[].month_finals`, blanked on the viewer's own row.
- **HR/Admin header (2026-12-03).** Above the tabs: four figures for the current month, each opening the screen that deals with it (waiting for approval across all months, with managers, yet to submit, approved of expected), a "Review n approvals" button, "Windows & setup", and a count on the Approvals tab. Refetched on tab change and after any approval action. Rules in `utils/pulse/adminGlance.ts`.
- **Insights period and small samples (2026-12-03).** Insights opens on the latest month with final scores and shows those scores (the ones Approvals shows); chips switch month or "Six-month average". API: `month=latest|YYYY-MM` on `/monthly-submissions/insights`; a month report has no promotion eligibility and never shows the viewer's own score. Month views compare with the previous month. **Nothing is held back for small samples**: no "early read" or "too early to tell"; charts, percentiles, verdicts and the trend show from the first result.
- **Bell curve by band (2026-12-03, replaces the score histogram).** The chart is over the five rating levels: a column and share per level, headcount under it, and a smooth curve through the shares that never overshoots (`utils/pulse/smoothPath.ts`), so it draws from the first result. "All bands" shows everyone with the bands compared underneath; a band chip shows that band with last period's shares. "Where people land" was folded into this card; the other four insight cards sit two by two at equal height.
- **Review windows stay in step (2026-12-03).** Writing Everyone (open, schedule, close) writes the Employees and Managers windows of that month. Closing one audience while Everyone is open closes Everyone and leaves the other as it was; opening both opens Everyone until the first of them ends. Rules in `app/domain/review_windows.py`.
- **Individual windows last 24 hours at most**, including older open-ended ones. Opening (or reopening) one notifies HR/Admin (`PULSE_WINDOW_OPENED`) with the person, month and closing time; it closes by itself.
- **People, not emails.** Activity, manager comments, window and scoring "Last changed by" show the person's name (`reviewed_by_name`, `edited_by_name`, `updated_by_name`), falling back to the email only when no user matches.
- **One message, one toast (2026-12-03, app-wide).** Each message is its own capsule at the top centre, with a countdown ring around its icon (paused on hover); at most four show at once. Only an identical message arriving while its toast is up is counted (×2) instead of repeated. Errors and long messages stay longer. Rules in `utils/toastRepeats.ts`.
- **Next-band KPIs.** The lookup now treats department spellings as the self review does (a "Manager" finds "Project Manager" KPIs; one table in `app/domain/band_ladder.py`). In the KPI step, KPI sets without parameters (managers, most non-tech roles) show the whole next band in the side panel. The "Path to Promotion" banner above the review was removed at the user's request; the dropdown under a submitted review stays.
- **KPIs for one person (2026-12-03).** Setup → KPI definitions has "By band, department & designation" and "For one person". A person's own active KPIs replace the standard set in their reviews; HR can add them one by one or copy the standard set and change it, and can switch back. Personal KPIs are switched off, never deleted, and months rated on either set keep their weights (`_scoring_weights`). They never appear in the standard lists, CSV import or next-band KPIs, and only HR/Admin can read or write them. Needs migration `20261203_01` (`kpi_definitions.user_id`).
- **Parameters from KPI names (2026-12-03).** The Project Manager sets write the parameter into the name ("Delivery: On-time…") and leave the column empty; the API now reads it from there (`app/domain/kpi_parameters.py`), so managers get parameter screens. Where the next band has no matching parameter, the side panel lists all of it.
- **No future months.** The month picker stops at the current month everywhere in Pulse, a window for a month that hasn't started can't be opened or scheduled, and never counts as open.
- **Close-the-window reminder.** While an earlier month's shared window is open, HR/Admin see a banner on every Pulse tab with a "Close <month>" button, and a daily 10:15 job (`pulse_close_past_windows_daily`) notifies them (only when `ENABLE_SCHEDULER` is on).
