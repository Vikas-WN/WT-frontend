import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { GuideChapter } from "@/content/guide/guideContent";

const PULSE_HREF = DASHBOARD_ROUTES.pulse;

/** The handbook's Pulse section. Keep the wording in step with the screens in `components/dashboard/pulse`. */
export const PULSE_CHAPTERS: GuideChapter[] = [
  {
    id: "pulse-self-review",
    audience: "shared",
    topic: "pulse",
    title: "Your monthly self review",
    summary: "Once a month, tell your reviewer what you worked on and how you think it went. It saves as you type, so you can do it in more than one sitting.",
    relatedHref: PULSE_HREF,
    steps: [
      {
        title: "Open My review",
        body: "Go to Grow → Pulse → My review and pick the month. You can fill in a month only while its review window is open; the badge on the right tells you. The panel on the left shows your progress, what is left, and a button that takes you back to where you stopped.",
      },
      {
        title: "Add your work and wins",
        body: "Pick 1 to 3 of the projects you worked on; your review goes to the managers of those projects at the same time. If you are not on a project, there is nothing to pick. Certifications (with a link or note as proof) and recognitions such as a Spot Award or MVP are optional and add bonus points.",
        shot: { id: "employee-review", caption: "Work and wins: projects, certifications and recognitions, with your progress on the left." },
      },
      {
        title: "Rate your KPIs",
        body: "KPIs are grouped by parameter, one screen each. Choose a level for every KPI. Add a reason of at least 50 characters for every level except Meets Expectations, which needs none. Under each choice you can see how it compares with last month.",
        tip: "Give one concrete example per KPI: what you did, and what changed because of it.",
        shot: { id: "employee-kpis", caption: "One parameter per screen, each KPI with its level and your reason." },
      },
      {
        title: "Rate the Webknot values",
        body: "Each value theme is its own card on one page. Give each a level, and a reason for every level except Meets Expectations.",
      },
      {
        title: "Read through and submit",
        body: "Check everything on one page. Some roles also choose an HR or Admin reviewer here. Once you submit, the review is with your reviewer and you can edit it again only if it is sent back to you.",
      },
      {
        title: "Reminders",
        body: "If your review is still waiting, WebTrak reminds you in the app and by email 5 days and 2 days before the month ends, as long as the window is open. HR can also send you a nudge.",
      },
    ],
  },
  {
    id: "pulse-growth",
    audience: "shared",
    topic: "pulse",
    title: "Your results and path to promotion",
    summary: "See where your reviews stand, and what the next band is measured on.",
    relatedHref: PULSE_HREF,
    steps: [
      {
        title: "Follow your reviews",
        body: "My KPI summary shows each month's progress from submitted to manager to final. Your score is shared once per six-month cycle (May to October, November to April), after the cycle ends. Monthly scores are not shown.",
        shot: { id: "employee-summary", caption: "My KPI summary: your ratings, six-month results and submission history." },
      },
      {
        title: "Open Path to Promotion",
        body: "At the top of My review, the Path to Promotion card shows your current band and the next one. Select it to open a side panel without losing your place. It lists the next band's KPIs by parameter. Bands do not match KPI for KPI, so read it as a whole picture of what the next level expects. It is for reference and is not rated.",
        shot: { id: "employee-path", caption: "Path to Promotion: your current band, the next one, and what it is measured on." },
      },
    ],
  },
  {
    id: "pulse-team-reviews",
    audience: "manager",
    topic: "pulse",
    title: "Reviewing your team",
    summary: "Rate your team's self reviews side by side, then pass them to HR or send them back.",
    relatedHref: PULSE_HREF,
    steps: [
      {
        title: "Start with who has waited longest",
        body: "Team reviews lists the people waiting on you, longest first. Pick someone to see their ratings next to yours. When more than one manager reviews the same person, you see each other's ratings and comments as they are made.",
        shot: { id: "manager-team", caption: "Team reviews: the queue on the left, their rating and yours side by side." },
      },
      {
        title: "Give your rating",
        body: "Choose your level for each KPI and value, or use Same as to agree with theirs. A reason is required when you rate above Meets Expectations. What's left shows anything you have not covered.",
      },
      {
        title: "Submit to HR or send back",
        body: "Submit to HR when you are done. This does not finalise the score: HR approves it. If something needs rework, send it back to the person with a comment that says what to change. If HR returns it to you, your earlier ratings are still there to edit.",
      },
    ],
  },
  {
    id: "pulse-running-the-month",
    audience: "hr",
    topic: "pulse",
    title: "Running the month",
    summary: "Open the window, watch progress, and nudge whoever is holding the month up.",
    relatedHref: PULSE_HREF,
    steps: [
      {
        title: "Open the review window",
        body: "In Setup → Review windows, open or schedule the month for Everyone, Employees or Managers. Leave Closes at blank to keep it open. For one late person, open an individual window instead; it closes by itself after 24 hours at most.",
        shot: { id: "hr-windows", caption: "Review windows for the month, shared and individual." },
      },
      {
        title: "Check the Overview",
        body: "The figures at the top show what is waiting for approval, what is with managers and who has yet to submit. Below them, Needs you lists what to act on and the progress bar shows where everyone stands.",
        shot: { id: "hr-overview", caption: "HR Overview: the month at a glance." },
      },
      {
        title: "Send reminders",
        body: "Use Nudge for one person or Remind all for the whole list. Reminders arrive in the app and by email. Anyone reminded in the last 12 hours is skipped.",
        tip: "Automatic nudges also go out 5 days and 2 days before the month ends, at 10:30 IST, to employees and managers whose window is open. The Overview shows the two dates.",
      },
      {
        title: "Keep the setup current",
        body: "Setup also holds KPI definitions (by role or for one person), Webknot values, the certification catalog and scoring.",
      },
    ],
  },
  {
    id: "pulse-approvals-insights",
    audience: "hr",
    topic: "pulse",
    title: "Approvals and insights",
    summary: "Make the final call on each review, then look at how the month went.",
    relatedHref: PULSE_HREF,
    steps: [
      {
        title: "Review before you approve",
        body: "Approvals shows each review's self and manager ratings, where they differ, and the score it will get. By default KPIs count for 90%, values for 10%, and certifications and recognitions add bonus points.",
        shot: { id: "hr-approvals", caption: "Approvals: the queue, the score if approved, and the ratings compared." },
      },
      {
        title: "Approve or send back to the manager",
        body: "Approving sets the final score and locks the review. If it needs another look, send it back to the manager with a comment. HR cannot send a review straight to the employee. You cannot approve your own review, or one you reviewed as its manager. To approve several at once, select them in the list.",
      },
      {
        title: "Read the insights",
        body: "Insights shows the typical result, who needs attention, how manager ratings compare with self ratings, and the spread of levels by band, for a month or the six-month cycle. Reports and the PDF and Excel buttons take the figures with you.",
        shot: { id: "hr-insights", caption: "Insights: the month's results and the spread by band." },
      },
    ],
  },
];

export const PULSE_HANDBOOK_COPY = {
  groupHeading: "Pulse reviews",
  eyebrow: "Pulse",
  title: "One review a month, three short stops",
  intro: "Pulse is WebTrak's monthly performance review. You say how the month went, your manager responds, and HR makes it final.",
  start: "Read the Pulse guide",
} as const;

export const PULSE_JOURNEY = [
  { who: "You", what: "Rate your KPIs and values, with an example for each." },
  { who: "Your manager", what: "Rates alongside you, then submits to HR or sends it back." },
  { who: "HR", what: "Approves, which sets the final score and locks the month." },
] as const;
