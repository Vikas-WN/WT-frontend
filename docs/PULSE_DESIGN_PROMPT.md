# Design brief: WebTrak Pulse (monthly performance reviews)

Copy everything below the line into Claude Design.

---

You are a senior product designer. Design the complete UI for **Pulse**, the monthly performance-review module of **WebTrak**, the internal workforce app of **Webknot Technologies** (a software consulting company). It is a desktop-first web app that must also work on tablet and phone. Design every screen listed below for each persona, with all of its states. Keep screens calm and uncluttered: one primary task per screen, progressive disclosure for detail, and no walls of cards.

## 1. Product context

- Every month, each employee rates themselves on their **KPIs** and the **Webknot values**, with a written reason for each rating.
- Their **manager** then rates the same items side by side and submits the review to **HR**.
- **HR/Admin** gives the final approval, which sets the score and locks the review.
- Scores roll up into **six-month cycles** (May–Oct and Nov–Apr), which drive promotions.
- Leadership (CEO, HR heads) use Pulse to see how reviews are progressing, who performs well, who needs attention, and whether managers rate fairly.

## 2. Personas (design for each)

1. **Employee:** fills in their monthly self review and sees past months. Never sees any score, except each six-month cycle's result after the cycle has ended.
2. **Manager** (Project, Delivery or Account Manager): reviews their team's self reviews side by side, then submits them to HR or sends them back to the employee. Also fills in their own self review.
3. **HR:** runs the month. Approves reviews (one at a time or in bulk), sends them back to the manager, chases people who are late, and reads insights and reports.
4. **Admin / CEO:** wants a one-glance view of how the organisation is performing. Configures the review windows, KPIs, values, certifications and scoring.

## 3. Rules the UI must reflect

- **Ratings are always shown as names, never digits:** Poor, Below Expectations, Meets Expectations, Above Expectations, Top/Exceptional (stored 1–5). Each level has a colour from rose (1) to emerald (5).
- **Reasons:** every employee rating needs a reason of at least **50 characters**. Show a live counter, e.g. "12/50 min · 38 more to go". The maximum is 1000 characters.
- **Manager reasons:** a manager KPI reason is **required only above Meets Expectations**. At Meets or below it is optional, and the box should say so. Every Webknot value needs a manager reason.
- **KPIs** are grouped by **parameter** (for example Technical Excellence 25%, Delivery Reliability 25%). Each KPI has a weight, and a parameter's weight is the sum of its KPIs'.
- **Next band:** while rating a parameter, the employee also sees what the **next band** expects for it (for example "What B7H expects in Technical Excellence"). No weights are shown there.
- **Webknot values** are grouped into **themes**: Extreme Ownership, Radical Honesty, Deliver Customer Delight, Learn and Share, Community Participation. People give **one rating and one reason per theme**, not per value.
- **Projects:** the employee picks 1–3 of their current projects, and the review goes to those projects' managers. Several managers may share one review draft; the first to submit decides.
- **Certifications:** the employee picks any number from a searchable multi-select. **Proof** (a link or a note) is **mandatory** for each one picked.
- **Recognitions:** a multi-select of **Spot Award, MVP, Super Squad, Employee of the Year**. People only select them: no "what was it for" note. Each adds a bonus.
- **Score:** about 90% KPIs and 10% values, plus certification and recognition bonus points, capped at 5. Promotion-eligible at 4.0 or above.
- **Workflow statuses** (every one needs a clear label, colour and "waiting on" hint):

  | Status | Label | Waiting on |
  |---|---|---|
  | Draft | Draft | Employee |
  | Submitted | With managers | Manager |
  | Needs review | Sent back to employee | Employee |
  | Manager submitted | Awaiting HR approval | HR |
  | Needs manager review | Sent back to manager | Manager |
  | Approved | Final | Locked, scored |

- **Send-back loop:**
  - HR can only send a review back **to the manager**, with comments.
  - The manager sees HR's note and their own previous ratings, editable. They either resubmit to HR, or use **"Send back to {employee first name}"**.
  - The employee redoes the review; it returns to the manager, then HR approves.
- **Review windows:** HR opens Pulse per month for Everyone, Employees only, Managers only, or one named person. Outside an open window, screens are read-only and say so.
- **Autosave:** drafts autosave. Show "Saving… / Saved / Couldn't save, will retry".

## 4. Layout and navigation

- **App shell (already exists, keep it):** a left sidebar with the app nav, and a top bar with breadcrumb, search, theme toggle and notifications. Pulse sits in the main area and uses the **full width** of very wide screens (2560px and up). Design for 1280, 1440, 1920 and 2560 desktop widths, an 1024 tablet and a 390 phone.
- **Page header:** the title "Pulse", a one-line description, then **tabs per persona**:
  - **Employee:** My review · My KPI summary
  - **Manager:** Team reviews · My review · My KPI summary
  - **HR / Admin:** Overview · Approvals · Insights · Reports · Manager reviews · My review · Setup
- **Month picker:** a "‹ Month Year ›" control with a popover of the last 12 months. Months that have something waiting show a dot.
- **Workspace pattern** for all work screens:
  - a **list or queue on the left** (about 20rem, sticky, searchable, filterable, **paginated**)
  - the **selected item's detail on the right**
  - a **decision bar pinned to the bottom** of the detail
  - no modals for the main work; modals only for small confirmations and forms
- **Pagination everywhere** a list can grow (queues, employee lists, KPI sets, reports, results tables, reminder lists): page size 10/25/50, "1–25 of 312", previous/next. No infinite scroll.

## 5. Screens to design

### Employee: My review (the self review)

- **Wide screens:** a sticky **journey panel** on the left with:
  - the month, autosave state and a progress ring (% complete)
  - the four steps with done/total counts
  - "What's left" (each line jumps to that item)
  - the Submit button, which is enabled only when everything is complete

  The step content fills the rest. **Narrow screens:** a compact header with a progress bar, a horizontal stepper, and a collapsible "What's left".
- **Step 1, Work & wins:** project picker (1–3, as chips or cards); certifications multi-select with a mandatory proof field per pick; recognitions as four selectable cards (select only, no note).
- **Step 2, KPIs:** **one parameter per screen**, with chips at the top for every parameter (done/total, a tick when complete). Two columns:
  - **Left:** each KPI in the parameter, with a rating dropdown (coloured level names) and a reason box with a 50-character counter.
  - **Right:** a quieter, sticky "Next band · What B7H expects in this parameter" panel.

  Previous / Next move between parameters and on to the neighbouring step.
- **Step 3, Webknot values:** one theme per screen. The screen lists the values the theme covers, with **one** rating and **one** reason for the whole theme.
- **Step 4, Read through & submit:** a read-through of everything entered (each line editable), a checklist while anything is missing, plus a reviewer picker (only for DM/PM/AM/HR/Admin, who choose an HR/Admin reviewer). Then submit.
- **States:**
  - window closed (read-only)
  - sent back (banner with the manager's comment)
  - submitted (read-only summary: "With your manager" or "Awaiting HR")
  - approved (locked)
  - no projects
  - loading, autosave error

### Employee: My KPI summary

- **No scores** for any month: no monthly score, averages or trend.
- A history of months with their status, and the rating names they gave.
- Six-month cycle results appear only after the cycle ends; until then show "Shared after this cycle ends".
- A "Path to promotion" panel shows the next band's KPIs.

### Manager: Team reviews

- **Left queue:** the team members waiting for the selected month, with search and pagination. Badges: "In progress" (another manager is editing), "Sent back by HR".
- **Right review:**
  - **Header:** the person, the month, co-reviewers, and a progress bar.
  - **HR banner** when HR sent the review back: "HR sent this back to you: … Your previous ratings are filled in."
  - **Tabs:** KPIs · Values · Certifications & recognitions.
  - **KPIs:** one parameter per screen, as in the employee flow. Each KPI is a **side-by-side comparison**: the employee's level and reason (read-only) on the left, the manager's rating and reason on the right, and a "Higher / Lower than the employee" tag when they differ.
  - **Values:** one theme per screen, with the employee's single answer beside the manager's.
- **Sticky decision bar:** a comments box (shared with co-reviewers and the employee; required to send back), **"Send back to {first name}"** and **"Submit to HR"** (with a confirm step).
- "Reviewing together with X" and live "X is editing" presence.
- **States:** manager window closed (read-only), nothing waiting this month (point to months with dots), already decided by a co-reviewer.

### HR / Admin: Overview (CEO and HR landing page)

- **Month progress:**
  - "% submitted · % approved"
  - "N people expected"
  - a stacked bar by stage (not started, in draft, sent back, with managers, awaiting HR, approved) with counts
- **Waiting on employees** (paginated):
  - each row: name, ID and stage
  - a **"Remind all"** button, plus a per-person **"Nudge"**
  - reminders go out as **in-app notifications and email**
  - show when each person was last reminded, to avoid spamming
- **Waiting on managers** (paginated):
  - each row: name, number of reviews waiting, oldest wait in days (amber from 3 days, red from 7)
  - "Remind all" and per-manager "Nudge", by notification and email
- **A link** to "N waiting for HR approval".
- **This cycle:**
  - top performers (top 5)
  - needs attention (below Meets)
  - promotion-eligible count
  - **manager calibration:** each manager's average rating against their people's self ratings, with the gap (for example "+0.75 vs self"), lenient and harsh raters highlighted
- **Export PDF / Excel**, branded (see section 6).

### HR: Approvals

- **Top:** month picker; a banner "Also waiting for your approval: November 2026 · 3" (links to other months); a one-line month strip (finalised x of y, awaiting your approval, with managers, sent back, average score).
- **Left queue** (paginated):
  - search and status filter chips with counts
  - checkboxes on reviews awaiting approval, with "Select all" and "Approve N" (bulk approve with confirm)
- **Right review pane:**
  - **Header:** person, status pill, a Submitted → Manager → Final stepper, the manager's summary, HR's last note, and a "Correct" button (HR can edit either side, with a required reason, logged).
  - **Score if approved:** KPIs (weighted), values (weighted), bonus points, total; promotion eligibility.
  - **Tabs:**
    - **Ratings:** KPIs by parameter and values by theme, employee and manager side by side with reasons, Higher/Lower tags, per-section averages, "Only show differences".
    - **Work & certifications:** projects, recognitions, certifications with proof links.
    - **Activity:** a timeline of submissions, decisions and HR corrections.
  - **Pinned decision bar:** comments for the manager, **"Send back to {manager}"**, **"Approve"**, and folded "Approval options" (tech showcase, score override).
  - An approved review shows only "Reopen…".

### HR: Insights

- **Filters:** cycle, project, manager type (Project / Delivery / Account Manager / HR-Admin reviewer), and manager.
- **Stat tiles:** people with a result, average and median, spread, promotion-eligible.
- **Rating distribution:** a histogram and bell curve with a promotion line; percentiles p10/p25/p75/p90.
- **Self vs manager vs final** comparison, manager calibration chart, by-department averages, 12-month trend line.
- **Six-month results table** (paginated, searchable): rank, person, months, self, manager, result, percentile, promotion badge.
- **Export PDF / Excel.**

### HR: Reports

- **Left:** a paginated employee list.
- **Right:** that person's all-time KPI summary, cycles, and a month-by-month history. Each month expands to the side-by-side comparison, and "Open review" opens it in a slide-over pane.
- **Export PDF / Excel** per employee.

### Admin: Setup

A side menu with five sections:

1. **Review windows:**
   - month picker
   - Everyone / Employees / Managers as rows (status pill, opens at, closes at, Open now / Close now / Schedule)
   - individual windows for one person (employee search, close time, list)
2. **KPI definitions:**
   - **Left:** KPI sets (designation × band × department; paginated, searchable, band and department filters), each with its total weight (green at 100%, amber under, red over).
   - **Right:** the selected set's KPIs grouped by parameter, with weight, name and criteria, and edit/delete on hover.
   - An "Over 100%" alert listing problem sets.
   - Add KPI, Edit set (bulk weights), Import CSV.
3. **Webknot values:** one card per theme with its values; add, edit and delete. The form fields are Title, Theme (with suggestions) and Active.
4. **Certifications:** the catalog list, with add, edit and delete.
5. **Scoring:**
   - a KPI/values weight slider
   - certification bonus and recognition bonus (lower rate, count, higher rate)
   - the promotion threshold
   - a live example of the highest reachable score

## 6. Branded exports (PDF and Excel)

- **PDF** (A4 landscape):
  - the **Webknot Technologies logo** and name at the top left, the report title and subtitle at the top right, and a brand-colour rule under the header
  - summary tiles, then tables with a shaded header row and zebra rows
  - a footer on every page: "Confidential — Webknot Technologies · Generated {date}" and "Page x of y"
- **Excel:** a branded title block at the top of each sheet (company, report title, generated date, "Confidential"), one sheet per section, and readable column widths.
- **Design these export documents:** the Overview report, Insights six-month results, and an employee KPI report.

## 7. Visual language

- **Fonts:** Inter (UI) and Plus Jakarta Sans (headings).
- **Brand blue:** `#3A56D4` in light mode; `#7D9FDB` in dark mode, where brand-coloured text and buttons use `#0A1226`.
- **Light theme:** page `#F6F6F7`, surfaces `#FFFFFF` / `#F9F9FA` / `#EFEFF2`, text `#0F1115`, muted `#52525B`, faint `#6B6B76`, border `rgba(15,17,21,0.09)`.
- **Dark theme:** page `#0B0D12`, surfaces `#12151C` / `#181C25` / `#1F242F`, text `#EEF0F4`, muted `#A0A8B6`, faint `#77808F`, border `rgba(255,255,255,0.085)`. Design **both themes**.
- **Shape:** rounded-2xl cards (16px) with 1px borders and very soft shadows; pills for statuses.
- **Status tones:** neutral grey, info sky, warning amber, danger rose, success emerald.
- **Iconography:** Lucide-style line icons.
- **Density:** comfortable by default. Avoid more than about 4 stat tiles in a row. Use whitespace and grouping instead of extra borders.

## 8. Every screen needs

- **States:** loading (skeletons), empty (a friendly line plus the next action), error (retry), read-only and locked.
- **Accessibility:** keyboard reachable; visible focus rings; WCAG AA contrast in both themes; status never conveyed by colour alone.
- **Confirmations:** for approve, bulk approve, send back, reminders and delete.
- **Toasts:** for outcomes ("Approved 12 reviews", "Reminder sent to 8 people").
- **Responsive behaviour:**
  - left lists collapse into a top selector on tablet and phone
  - decision bars stay pinned at the bottom
  - tables scroll sideways inside their card

## 9. Deliverables

1. Full-page designs for every screen in section 5, for each persona, at 1440 and 2560 wide, light and dark.
2. Tablet (1024) and phone (390) versions of: the self review, the manager review, Approvals and Overview.
3. A small component sheet: rating dropdown with level colours, reason box with counter, status pill, stage stepper, side-by-side comparison row, parameter chips, queue row, decision bar, pagination, month picker, reminder/nudge control, export buttons, empty and error states.
4. The three branded export documents (section 6).
5. Short annotations wherever behaviour isn't obvious (what is pinned, what paginates, what each confirmation says).
