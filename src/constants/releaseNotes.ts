/**
 * What's new — announced once per release, to every user, by the dialog in
 * components/dashboard/whats-new.
 *
 * TO ANNOUNCE A DEPLOYMENT: add an entry at the TOP of RELEASE_NOTES with a new `id`, then deploy.
 * Nothing else is needed: each user sees the dialog once, on their next visit, and never again
 * for that release. A deployment with no new entry shows nothing (an empty "what's new" is noise).
 *
 * Rules (enforced by scripts/tests/releaseNotes.test.mjs, which fails the test run if broken):
 *  - `id` is `YYYY-MM-DD-NN` (release date + a two-digit counter for several in a day). Ids sort
 *    chronologically as plain strings — that ordering is how "newer than what you've seen" works,
 *    so it must always increase. Never reuse or renumber an id: users who saw it would see it again.
 *  - Newest first.
 *  - Write for the people using the app: what they can now do or what stopped going wrong, in one
 *    or two plain sentences. Not commit messages, not file names.
 *
 * Keep this file free of imports so it can be unit-tested directly.
 */

export interface ReleaseHighlight {
  /** The part of the app this is about, shown as a small label. */
  area: string;
  title: string;
  description: string;
}

export interface ReleaseNote {
  id: string;
  /** ISO date (YYYY-MM-DD) the release went out. */
  releasedOn: string;
  title: string;
  highlights: readonly ReleaseHighlight[];
}

export const RELEASE_NOTES: readonly ReleaseNote[] = [
  {
    id: "2026-12-29-06",
    releasedOn: "2026-12-29",
    title: "A changed role stays changed",
    highlights: [
      {
        area: "People",
        title: "Changing someone's portal role works again",
        description: "A new role under Access could go back to the old one after a moment. It now replaces the old role everywhere, on projects too. If you changed one before and it went back, choose it once more.",
      },
    ],
  },
  {
    id: "2026-12-29-05",
    releasedOn: "2026-12-29",
    title: "Delete a space you don't need",
    highlights: [
      {
        area: "Spaces",
        title: "Delete a space",
        description: "Administrators of a space find it at the end of its settings, under General. Type the space's key to confirm. Its tickets and files are gone for good; the project and logged time stay.",
      },
    ],
  },
  {
    id: "2026-12-29-04",
    releasedOn: "2026-12-29",
    title: "Clients can join a project's space",
    highlights: [
      {
        area: "Spaces",
        title: "Work with the client on the same board",
        description: "An administrator of a space can let the project's client in, in the space's settings. They see the tickets, create their own, comment and move them. It is off until somebody switches it on.",
      },
      {
        area: "Spaces",
        title: "Comments and files stay with the team",
        description: "In a space with client access, every comment and file is for the team only until you choose “Client can read”. Everything written before stays with the team.",
      },
      {
        area: "Clients",
        title: "Invite people of a client",
        description: "HR and Admin find them under Clients, People: invite someone with their own Google account, allocate them to a project and say until when.",
      },
    ],
  },
  {
    id: "2026-12-29-03",
    releasedOn: "2026-12-29",
    title: "Spaces: sprints, reports and live boards",
    highlights: [
      {
        area: "Spaces",
        title: "Plan in sprints",
        description: "A new page shows your sprints and, under them, the backlog: everything that is in no sprint yet. Drag tickets into a sprint, start it, and end it when the time is up. Overdue tickets are counted in both. Tickets can have an estimate in points.",
      },
      {
        area: "Spaces",
        title: "Reports that build themselves",
        description: "See what is left in the sprint day by day, how much each sprint finished, how long tickets usually take, and who has how much open.",
      },
      {
        area: "Spaces",
        title: "Boards move while you watch",
        description: "When a colleague moves or changes a ticket, you see it within moments, without reloading. The faces at the top show who is here now.",
      },
      {
        area: "Spaces",
        title: "Files by drag and drop",
        description: "Drop pictures, PDFs, text files and videos on a ticket. You see the progress, and a clear reason if a file can't be added.",
      },
      {
        area: "Spaces",
        title: "A round logo for your space",
        description: "Administrators of a space select the pencil on its logo, place the picture in the circle and save.",
      },
      {
        area: "Spaces",
        title: "Find yourself at once",
        description: "Your own name says (You) wherever a space names people: in the people list, on tickets, in comments and in reports.",
      },
      {
        area: "Allocations",
        title: "From a project to its space",
        description: "My allocations and the project's page now link to the space. If a project has none yet, its manager can create it there.",
      },
      {
        area: "Sign-in",
        title: "A new sign-in page",
        description: "It looks better on a computer and a phone. You sign in with Google as before.",
      },
    ],
  },
  {
    id: "2026-12-29-02",
    releasedOn: "2026-12-29",
    title: "Change your picture in one click",
    highlights: [
      {
        area: "Profile",
        title: "A pencil on your picture",
        description: "Open your profile and select the pencil on your picture or initials. Choose a photo, crop it and save. Nothing else on your profile changes.",
      },
    ],
  },
  {
    id: "2026-12-29-01",
    releasedOn: "2026-12-29",
    title: "Allocate people ahead of time",
    highlights: [
      {
        area: "Allocations",
        title: "Plan the next period now",
        description: "HR can allocate someone to a project before the date, also to a project they are on already. It starts by itself on the first day. If the person is still busy, the form says from which day there is room.",
      },
      {
        area: "Account menu",
        title: "Choosing a role works again",
        description: "The list under \"Acting as\" opened behind the menu. Now it opens in front, so you can switch between your roles.",
      },
    ],
  },
  {
    id: "2026-12-28-03",
    releasedOn: "2026-12-28",
    title: "A face next to every name",
    highlights: [
      {
        area: "Everywhere",
        title: "See who it is",
        description:
          "Requests, time logs, projects, reports, reviews and learning show a photo left of each name, or the person's initials. The initials have the same colour on every page.",
      },
      {
        area: "Everywhere",
        title: "One click for more",
        description: "Click a face to see what the person does and which team they are in, and to send them a message.",
      },
    ],
  },
  {
    id: "2026-12-28-02",
    releasedOn: "2026-12-28",
    title: "Emails that are easier to read",
    highlights: [
      {
        area: "Emails",
        title: "A cleaner look",
        description:
          "WebTrak's emails say what happened in the headline, list the facts below it and have one clear button. They fit your screen, your phone and dark mode, and end with how to reach Webknot.",
      },
      {
        area: "Requests",
        title: "The number of days, in every email",
        description:
          "Emails about leave, work from home and comp off now show how many days it is, next to the dates. For leave, weekends and holidays are not counted.",
      },
    ],
  },
  {
    id: "2026-12-28-01",
    releasedOn: "2026-12-28",
    title: "A new WebTrak, built around your work",
    highlights: [
      {
        area: "Everywhere",
        title: "One clear look",
        description: "Every page now follows the same layout, with denser lists, simpler filters and details that open beside the list.",
      },
      {
        area: "Home",
        title: "See what needs you first",
        description: "Home starts with your key figures and the things waiting for you, each with one button that takes you to the right place.",
      },
      {
        area: "Home",
        title: "Your week at a glance",
        description: "New cards show your hours day by day, where your time went, and what is coming up. Approvers also see who is out on the next working days.",
      },
      {
        area: "Home",
        title: "Your leave for the whole year",
        description: "My leave shows your total, used and available days, for each type of leave. In Analytics you see them month by month, with every day off listed.",
      },
      {
        area: "Home",
        title: "Explore your time in charts",
        description: "Open Analytics on Home and select a week, project or person to filter every chart by it. Managers see their team, and HR and Admin see the whole company.",
      },
      {
        area: "Leave",
        title: "Know your balance before you send",
        description: "While you fill in a request you see the days it takes, and what is left afterwards.",
      },
      {
        area: "Requests",
        title: "Pending requests come first",
        description: "Managers and HR see what is waiting at the top, and can filter by status.",
      },
      {
        area: "Meeting rooms",
        title: "Book from the timeline",
        description: "See every room's day at a glance, and pick a free time to book it.",
      },
    ],
  },
  {
    id: "2026-12-27-07",
    releasedOn: "2026-12-27",
    title: "A clearer header and a true black theme",
    highlights: [
      {
        area: "Navigation",
        title: "More room for your work",
        description: "Use the button beside the page name to switch between the full sidebar and a narrow column of icons. On a phone, the menu opens in the same spot.",
      },
      {
        area: "Appearance",
        title: "True black in dark mode",
        description: "The workspace, sidebar and header now use a black background. A slimmer WebKnot banner leaves more room for profile details.",
      },
      {
        area: "Profile",
        title: "Less background activity",
        description: "Your profile now refreshes on schedule without repeatedly reloading the same details.",
      },
      {
        area: "Companions",
        title: "Keep your companion where you want it",
        description: "Right-click, long-press or use Shift+F10 to switch companions, play or take a nap. Choose Pin here to stop wandering, then drag to move the pin.",
      },
      {
        area: "Projects",
        title: "Project cards open reliably",
        description: "You can browse projects even when they have no linked opportunities. Inactive projects now show their status.",
      },
    ],
  },
  {
    id: "2026-12-27-06",
    releasedOn: "2026-12-27",
    title: "Tidier Google Chat, and any space for celebrations",
    highlights: [
      {
        area: "Google Chat",
        title: "Private answers go away once used",
        description: "In a space, an answer only you can see disappears after you press one of its buttons. Press Dismiss to put it away yourself.",
      },
      {
        area: "Google Chat",
        title: "Ask who is in a space",
        description: "Write \"@WebTrak who is in this space?\" to see everyone in it and who manages it.",
      },
      {
        area: "Celebrations",
        title: "Choose any of your spaces",
        description: "HR can pick any Google Chat space they are in. If WebTrak isn't there yet, it asks first and then adds itself.",
      },
    ],
  },
  {
    id: "2026-12-27-05",
    releasedOn: "2026-12-27",
    title: "Write chat messages the way you want",
    highlights: [
      {
        area: "Chat",
        title: "Formatting, links, lists and code",
        description: "Use the bar above the message, or type Markdown. Show or hide the bar with the Aa button.",
      },
      {
        area: "Chat",
        title: "Mention people and use shortcuts",
        description: "Type @ to mention someone in the conversation, or / to open a shortcut.",
      },
      {
        area: "Google Chat",
        title: "Ask who works on a project",
        description: "Ask WebTrak \"Who works on …?\" to see the names and who manages it. Dates and percentages stay private.",
      },
    ],
  },
  {
    id: "2026-12-27-04",
    releasedOn: "2026-12-27",
    title: "WebTrak answers your questions in Google Chat",
    highlights: [
      {
        area: "Google Chat",
        title: "Ask in your own words",
        description: "WebTrak answers questions about your leave, time logs, projects and company policies, and numbers its sources, so you can check each answer.",
      },
      {
        area: "Google Chat",
        title: "See what it is doing",
        description: "While WebTrak works, you see each step, in direct chats and in spaces. In a space, only you see the answer. Type usage to see how many questions you asked.",
      },
      {
        area: "Settings",
        title: "Your own Google account, if you allow it",
        description: "Connect your Google account and WebTrak can search your files and chats, check your calendar and to-dos, and prepare messages and meetings. Nothing is sent until you press the button.",
      },
    ],
  },
  {
    id: "2026-12-27-03",
    releasedOn: "2026-12-27",
    title: "Allocations, easier to read",
    highlights: [
      {
        area: "My allocations",
        title: "See how long you have on each project",
        description: "Each project shows your share of time and a bar with the days left. Open it to see your managers and team.",
      },
      {
        area: "Projects",
        title: "A clearer Projects & capacity page",
        description: "HR and Admin see who is ending soon and who has free time. Choose a person to see everything they are on, now and before.",
      },
    ],
  },
  {
    id: "2026-12-27-02",
    releasedOn: "2026-12-27",
    title: "Celebrations in Google Chat",
    highlights: [
      {
        area: "Celebrations",
        title: "Birthdays, work anniversaries and new joiners",
        description: "WebTrak can share them in the company's Google Chat spaces. Managers are asked for a few words before a work anniversary on their team.",
      },
      {
        area: "Settings",
        title: "You choose what is shared about you",
        description: "Under Settings, What Google Chat shows about you, you can opt out. Your age is never shown, and your phone number only if you say yes.",
      },
    ],
  },
  {
    id: "2026-12-27-01",
    releasedOn: "2026-12-27",
    title: "Correct approved time logs, and a tidier team calendar",
    highlights: [
      {
        area: "Time logs",
        title: "Fix an entry after it was approved",
        description: "Open the day, choose Correct on the approved entry and send your change. HR or an Admin approves it, and it counts as pending until then.",
      },
      {
        area: "Team time",
        title: "The team calendar has pages",
        description: "See 10 people at a time, or choose up to 100. Search still finds anyone on the team.",
      },
    ],
  },
  {
    id: "2026-12-26-02",
    releasedOn: "2026-12-26",
    title: "Expense claims and faster search",
    highlights: [
      {
        area: "Expenses",
        title: "Claim back what you spent for work",
        description: "Add your receipts and send one claim. Your manager approves it, Finance pays it, and you are told at each step.",
      },
      {
        area: "Team time",
        title: "A heads-up when someone's weeks run long",
        description: "Managers are told when a person on their team logs more than 45 hours a week for three weeks, and can note what they did about it.",
      },
      {
        area: "Search",
        title: "Results as you type, everywhere",
        description: "Assets, wiki pages and leave balances now search while you type, with no need to press Enter.",
      },
    ],
  },
  {
    id: "2026-12-26-01",
    releasedOn: "2026-12-26",
    title: "Share app keys safely",
    highlights: [
      {
        area: "Apps & keys",
        title: "Send a key by one-time link",
        description: "Admins can email someone a link that opens once and needs an access code. The key is never in the email, and you are told when it is collected.",
      },
    ],
  },
  {
    id: "2026-12-22-05",
    releasedOn: "2026-12-22",
    title: "See your time off take shape",
    highlights: [
      {
        area: "Leave",
        title: "Your days, pictured",
        description: "The days you pick fill in one by one, with weekends and holidays left out, and your balance shows how much the request would use.",
      },
      {
        area: "Work from home",
        title: "Your week at a glance",
        description: "The house moves to the day you choose. For a half day, one of its two windows lights up.",
      },
      {
        area: "Comp-off",
        title: "Follow your request",
        description: "When a leave, comp-off or work from home request is accepted, it flies to your list and arrives highlighted, so you can see where it went.",
      },
    ],
  },
  {
    id: "2026-12-22-04",
    releasedOn: "2026-12-22",
    title: "Drag your time into place",
    highlights: [
      {
        area: "Time logs",
        title: "Move and stretch an entry",
        description:
          "While adding or editing time, drag the entry along your day, or pull either end to make it longer or shorter. It moves in 15-minute steps and stops at other entries and at the longest entry allowed.",
      },
      {
        area: "Time logs",
        title: "See your time being submitted",
        description:
          "When you submit, each entry turns to pending in turn, followed by your day and your week. Opening an entry now grows out of its card.",
      },
    ],
  },
  {
    id: "2026-12-22-03",
    releasedOn: "2026-12-22",
    title: "Fix a rejected time log and send it back",
    highlights: [
      {
        area: "Time logs",
        title: "Correct it instead of starting again",
        description:
          "When a manager rejects an entry, open that day and choose Fix & resubmit. Your manager's remark stays in view while you correct it, and Resubmit sends it back for approval.",
      },
      {
        area: "Time logs",
        title: "Rejected time no longer blocks the slot",
        description:
          "You can log other work at the time of a rejected entry. Before, WebTrak said it overlapped.",
      },
    ],
  },
  {
    id: "2026-12-22-02",
    releasedOn: "2026-12-22",
    title: "A new way to add your time",
    highlights: [
      {
        area: "Time logs",
        title: "Your week, month and day together",
        description:
          "Add time logs now shows the hours you have submitted this week, the calendar and the day you picked on one page. Opening a day no longer covers the calendar.",
      },
      {
        area: "Time logs",
        title: "See your day fill up",
        description:
          "Each entry is drawn on a timeline of your day, so gaps are easy to spot. While you add time, an overlap or an entry that is too long turns red straight away.",
      },
      {
        area: "Time logs",
        title: "Fewer clicks for each entry",
        description:
          "Pick a length such as 30m or 2h in one tap, continue from where your last entry ended, and choose the task from buttons instead of lists.",
      },
    ],
  },
  {
    id: "2026-12-22-01",
    releasedOn: "2026-12-22",
    title: "Fewer unexpected sign-outs",
    highlights: [
      {
        area: "Sign-in",
        title: "Stay signed in while you are using WebTrak",
        description:
          "Locking your phone, switching networks or keeping several tabs open no longer signs you out early, in the installed app or the browser. You are signed out after 4 hours without activity.",
      },
    ],
  },
  {
    id: "2026-12-21-02",
    releasedOn: "2026-12-21",
    title: "Clearer time-log calendar and fixes for managers",
    highlights: [
      {
        area: "Time logs",
        title: "See at a glance what is approved",
        description:
          "On your time-log calendar, approved hours are green and hours still waiting for your manager are shown as pending in purple.",
      },
      {
        area: "Time logs",
        title: "Company holidays on your calendar",
        description:
          "Holidays from the company holiday calendar now show in red on your time-log calendar, just like on the Holidays page. Optional holidays are marked as optional.",
      },
      {
        area: "Team time",
        title: "Delivery and Account Managers can approve",
        description:
          "Delivery and Account Managers can now approve or reject a day or week for their projects; before, this showed a permission error. Selecting a day with nothing logged now shows only that day.",
      },
    ],
  },
  {
    id: "2026-12-21-01",
    releasedOn: "2026-12-21",
    title: "Shorter time-log entries and a monthly team view",
    highlights: [
      {
        area: "Time logs",
        title: "One entry can cover up to 3 hours",
        description:
          "Log any time of day, but split longer work into entries of 3 hours or less, for example 09:00–12:00 and 12:00–14:30. Admins can change the limit in Settings.",
      },
      {
        area: "Time logs",
        title: "Type a time or pick from a short list",
        description:
          "From and To now take typing, like 930, 2:30pm or 14:30, or a short list that opens at the current time. To shows how long each choice would be, and moving From keeps the entry's length.",
      },
      {
        area: "Team time",
        title: "See the whole month at once",
        description: "Switch between Week and Month on the team calendar. Select a name to see that person's entries for the period.",
      },
      {
        area: "Team time",
        title: "Approve a whole week in one go",
        description:
          "Anyone with time waiting for review has an amber Review button next to their weekly total. Open it, check the entries, then choose Approve week or Reject week.",
      },
      {
        area: "Reports",
        title: "Choosing a project picks its people",
        description: "In Export report, ticking a project now ticks everyone on it, so you can see exactly who the PDF covers.",
      },
    ],
  },
  {
    id: "2026-12-13-01",
    releasedOn: "2026-12-13",
    title: "Leave for 1.5 days, 2.5 days and more",
    highlights: [
      {
        area: "Leave",
        title: "Start or end a leave on a half day",
        description:
          "When you apply for leave over several days, you can now tick \"First day is a half day\" and/or \"Last day is a half day\", so you can take 1.5, 2.5 or 3.5 days in one request. The balance check shows the exact days before you submit.",
      },
      {
        area: "Leave",
        title: "A half day can be paired with half a day of work from home",
        description:
          "On the half day your leave starts or ends, you can still book half a day of work from home. Who's out and the approval emails now say which day is a half day.",
      },
    ],
  },
  {
    id: "2026-11-18-02",
    releasedOn: "2026-11-18",
    title: "Employee Handbook on Home, and client approval for on-site leave",
    highlights: [
      {
        area: "Home",
        title: "The Employee Handbook is one click away",
        description:
          "A new Employee Handbook card on Home opens the latest handbook in a new tab, where you can search, zoom and download it. Admins upload new versions from the same card.",
      },
      {
        area: "Leave",
        title: "On-site? Attach the client's approval email",
        description:
          "If you work on-site at a client, a leave request now needs a screenshot or PDF of the client's email approving it. Your managers and HR can open it from the request.",
      },
      {
        area: "Approvals",
        title: "The reject dialog reads properly",
        description: "The reason dialog for rejecting or switching a decision no longer cuts off its text inside the list.",
      },
    ],
  },
  {
    id: "2026-11-18-01",
    releasedOn: "2026-11-18",
    title: "Leave and WFH: clearer approvals, easier cancelling",
    highlights: [
      {
        area: "Approvals",
        title: "Switch an approval to a rejection, or the other way round",
        description:
          "Next to a request you approved you now see Reject, and next to one you rejected, Approve. Use it to change your own decision until the end of the day the leave or WFH starts. The employee is told and the leave balance follows.",
      },
      {
        area: "Approvals",
        title: "A simpler Approval status column",
        description:
          "The status column is now called Approval status, and it only adds \"by Secondary\" when a secondary manager made the decision.",
      },
      {
        area: "My requests",
        title: "Cancel your approved leave or WFH up to the day it starts",
        description:
          "The 24-hour limit is gone: you can cancel an approved request any time until the end of the day it starts, and your balance is restored. Once the date has passed, the delete icon is greyed out and HR cancels it for you.",
      },
      {
        area: "Work from home",
        title: "More than one WFH day in a week is approved by HR",
        description:
          "A request for a second WFH day in a week, or several days at once, goes to HR. Managers see it on their list with its status, without Approve or Reject buttons.",
      },
      {
        area: "My requests",
        title: "Request type and number of days are shown separately",
        description:
          "Request type is now always Leave, Work from home or Comp Off. A half day shows as 0.5 in the new Days column.",
      },
    ],
  },
  {
    id: "2026-10-22-01",
    releasedOn: "2026-10-22",
    title: "A calmer workspace, built around your day",
    highlights: [
      {area:"Workspace",title:"A clearer view of your work",description:"Refined navigation, page layouts, forms and lists across the portals. Home puts useful actions first, and project cards bring names, status and dates together."},
      {area:"Mobile",title:"Comfortable on every screen",description:"A compact desktop navigation rail, a full mobile drawer, and readable record views on phones. Settings now gives each companion room to breathe."},
      {area:"HR & Admin",title:"Review your data before importing",description:"Find organization editors in Data management. Bulk imports include current templates, local file checks, a preview and confirmation before records are sent."},
      {area:"Your space",title:"Companions with a little more character",description:"Choose Knot, a Virat Kohli fan-art companion, Goku, Pikachu or Charmander in Settings. Character actions, smoother movement and contained festival celebrations make the workspace feel more personal."},
    ],
  },
  {
    id: "2026-10-21-01",
    releasedOn: "2026-10-21",
    title: "A fresh look, and Work from home on its own page",
    highlights: [
      {
        area: "Design",
        title: "WebTrak has a new look",
        description:
          "A lighter sidebar with counts, a search bar at the top, and redesigned pages: Home, People, Who's out, Meeting rooms, Assets, Clients and more.",
      },
      {
        area: "Work from home",
        title: "Work from home has its own page",
        description:
          "Apply for a WFH day, track your requests and ask for a custom exception from Work from home in the sidebar. It is no longer a tab inside Leave.",
      },
      {
        area: "Leave",
        title: "Submitting leave no longer waits on email",
        description:
          "Your request is saved and shown straight away; the emails to your approvers go out in the background.",
      },
    ],
  },
  {
    id: "2026-10-20-01",
    releasedOn: "2026-10-20",
    title: "Leave is credited at month end",
    highlights: [
      {
        area: "Leave",
        title: "Credited on the last day of the month",
        description:
          "Each month's 1.5 days now arrive on that month's last day, not the 1st, so leave in a month is taken from what you had earned before it. Your balance will look 1.5 days lower than before until the month ends.",
      },
      {
        area: "Leave",
        title: "New joiners: credit for the month you join",
        description:
          "In the month you join you are credited 0.5 day if you work at least 10 days of it, 1 day for at least 20, and 1.5 days for the whole month (30 days, or 28 in February). It arrives on that month's last day.",
      },
      {
        area: "Leave",
        title: "Manager picker no longer disappears",
        description:
          "If your allocations could not be loaded, the primary and secondary manager choices were hidden and leave could not be submitted. They now stay visible, and the message tells you what to do if they are missing.",
      },
    ],
  },
  {
    id: "2026-10-16-01",
    releasedOn: "2026-10-16",
    title: "Leave follows the Employee Handbook",
    highlights: [
      {
        area: "Leave",
        title: "Primary and Secondary the way the handbook says",
        description:
          "Each month's 1.5 days go to Primary until its 11 days are credited, then to Secondary. Leave comes off Primary first. At year end, unused Primary carries forward (up to 7 days) as Secondary and up to 4 days can be encashed; Secondary never carries.",
      },
      {
        area: "Leave",
        title: "Your year at a glance",
        description:
          "Home and the leave page now show this year's credited days, what you have taken (approved) and what is waiting for approval, and your balance. The balance forecast and month-by-month plan are gone.",
      },
    ],
  },
  {
    id: "2026-10-13-04",
    releasedOn: "2026-10-13",
    title: "Send files and react in Chat",
    highlights: [
      {
        area: "Chat",
        title: "Photos, videos, audio and documents",
        description:
          "Use the paperclip, drop a file on the message box, or paste a picture to send it. Photos and videos show in the conversation; PDFs, Word, Excel and PowerPoint files download with one click.",
      },
      {
        area: "Chat",
        title: "Reactions and emoji",
        description: "React to any message with an emoji (try 🎉), and pick emoji from the new smiley button. Typing /shrug or /party adds a bit of fun.",
      },
      {
        area: "Chat",
        title: "Profile photos in chat",
        description: "People now appear with their profile photo in conversations, the list and the people search, instead of just initials.",
      },
    ],
  },
  {
    id: "2026-10-13-03",
    releasedOn: "2026-10-13",
    title: "Chat with your colleagues",
    highlights: [
      {
        area: "Chat",
        title: "Message anyone, or a whole channel",
        description:
          "The new Chat page lets you send a direct message to a colleague or talk in a channel. Anyone can create a public channel, or a private one for just the people they add.",
      },
      {
        area: "Chat",
        title: "Private, unless reported",
        description:
          "Nobody in HR or admin can read your chats. If you report a message, only that message and a few around it go to HR, and the access is logged. Messages are deleted after a year.",
      },
    ],
  },
  {
    id: "2026-10-13-02",
    releasedOn: "2026-10-13",
    title: "See over- and under-use week by week",
    highlights: [
      {
        area: "Reports",
        title: "Utilisation heatmap",
        description:
          "A new report under Reports shows every person's planned load (from allocations) and actual load (from logged hours) week by week, grouped by department, so over-allocation and idle time show up early.",
      },
    ],
  },
  {
    id: "2026-10-13-01",
    releasedOn: "2026-10-13",
    title: "The dashboard fits phones properly",
    highlights: [
      {
        area: "Mobile",
        title: "Readable header and cleaner screen edge on phones",
        description:
          "On a phone the page title is no longer squeezed to a single letter (the role switcher now lives in the menu), the dark strip along the left edge is gone, and the Home cards fit even the smallest screens.",
      },
    ],
  },
  {
    id: "2026-10-09-01",
    releasedOn: "2026-10-09",
    title: "Bug reports with files, a longer reason box, and a tidier Home",
    highlights: [
      {
        area: "Leave & WFH",
        title: "Room to explain your request properly",
        description:
          "The reason on a leave or work-from-home request can now be up to 1000 characters (it was 200), with a counter under the box that warns you as you get close and tells you if pasted text had to be shortened.",
      },
      {
        area: "Bug reports",
        title: "Attach screenshots and recordings to a bug report",
        description:
          "When you report a bug you can now attach screenshots (or paste one), a short screen recording or a log file. The report also carries the exact time, your browser and screen, and the last few steps, so it can be reproduced quickly.",
      },
      {
        area: "Home",
        title: "A tidier, roomier Home screen",
        description:
          "Home cards now fit their content instead of stretching to fill the screen. Approvers see the actual requests waiting for them, and attendance shows where everyone is at a glance.",
      },
      {
        area: "App",
        title: "Back, forward and refresh buttons in the installed app",
        description:
          "When you use WebTrak as an installed app there is no browser toolbar, so it now has its own back, forward and refresh buttons next to the page title.",
      },
    ],
  },
  {
    id: "2026-10-08-01",
    releasedOn: "2026-10-08",
    title: "A clearer leave card, and calendars for Who's Out and holidays",
    highlights: [
      {
        area: "Home",
        title: "Your leave year at a glance",
        description:
          "The leave card now shows what you carried forward, what you have accrued this year, the leave you have taken and your balance, with your primary, secondary and comp-off split underneath.",
      },
      {
        area: "Home",
        title: "Your leave requests at a glance",
        description:
          "Right under the balance you can see your pending requests and your approved leave that is coming up, with the dates and status of each.",
      },
      {
        area: "Leave",
        title: "A fresh leave year every 1 January",
        description:
          "On 1 January primary and secondary leave start again from zero, and up to 4 of your unused days carry forward into secondary. The month-by-month plan on the Leave page now shows this.",
      },
      {
        area: "Holiday Calendar",
        title: "The holiday calendar, month by month",
        description:
          "The holiday calendar now opens as a month calendar with every holiday named on its day, a quick strip to jump between months, and the month's holidays listed beside it — for employees and HR alike. The table is one click away if you prefer it.",
      },
      {
        area: "Who's Out",
        title: "A proper team calendar",
        description:
          "Who's Out now opens as a month calendar: leave, work-from-home and holidays are colour-coded on each day, and tapping a day lists exactly who is out.",
      },
    ],
  },
  {
    id: "2026-10-07-08",
    releasedOn: "2026-10-07",
    title: "Knot dresses up and plays for the festivals",
    highlights: [
      {
        area: "Look & feel",
        title: "Cricket, Diwali, Christmas and Holi games",
        description:
          "During a festive look Knot gets a costume and plays: it hits sixes in cricket season, lights a diya and sets off crackers at Diwali, throws colour at Holi, and as Santa it laughs when shaken and cries when dropped from a height.",
      },
    ],
  },
  {
    id: "2026-10-07-07",
    releasedOn: "2026-10-07",
    title: "Optional holidays show up again",
    highlights: [
      {
        area: "Holidays",
        title: "Optional holidays are marked optional",
        description:
          "Holidays that the company sheet marks as optional, such as \"Optional with Muharram\", now appear as optional in the calendar, with their note, instead of as mandatory. HR needs to re-upload the sheet once to fix the existing year.",
      },
    ],
  },
  {
    id: "2026-10-07-06",
    releasedOn: "2026-10-07",
    title: "Meet Knot, your desk pet",
    highlights: [
      {
        area: "Look & feel",
        title: "A little companion that plays along",
        description:
          "Knot wanders the bottom of your screen and follows your cursor. Drag and throw it, click it, double-click for a party, hold it to pet it, right-click for options. It cheers when you approve something and naps when you are away. Hide it in Settings.",
      },
      {
        area: "Pulse",
        title: "Review fixes for phones",
        description:
          "The rating scale now shows readable labels on phones and in two columns, and the review header and steps no longer push the page sideways.",
      },
    ],
  },
  {
    id: "2026-10-07-05",
    releasedOn: "2026-10-07",
    title: "Skills matrix, a mascot and some festive touches",
    highlights: [
      {
        area: "Skills",
        title: "Ask who knows what, and who is free",
        description:
          "Managers and HR can now type a question like \"who knows React and is free next month\" in the new Skills Matrix and see matching people, their ratings and how much time they have free, as cards or a grid.",
      },
      {
        area: "Celebrations",
        title: "A proper welcome, and big anniversary moments",
        description:
          "New joiners get a welcome message and the company sees a welcome announcement on their joining day. Work-anniversary milestones now get a full celebration on your Home, with confetti.",
      },
      {
        area: "Look & feel",
        title: "Meet Knot, plus optional festive looks and sounds",
        description:
          "Knot, our new mascot, keeps you company while pages load and when something goes wrong. HR can switch on a subtle festive look for Diwali, Holi, Christmas and the cricket season. Approval sounds and vibration are in Settings, off by default.",
      },
    ],
  },
  {
    id: "2026-10-07-04",
    releasedOn: "2026-10-07",
    title: "Pulse insights and a tighter cancel window",
    highlights: [
      {
        area: "Pulse",
        title: "Six-month results, bell curve and a year at a glance",
        description:
          "HR has a new Insights tab: pick a six-month cycle to see the bell curve, self vs manager vs final ratings, departments and a 12-month trend, and export everyone's result. Employees see their own six-month results and trend too.",
      },
      {
        area: "Leave",
        title: "Cancel an approved request within 24 hours",
        description:
          "You can cancel an approved leave or WFH request yourself for 24 hours after you submit it, as long as it has not started. After that, ask HR to cancel it.",
      },
    ],
  },
  {
    id: "2026-10-07-03",
    releasedOn: "2026-10-07",
    title: "A fresh look for Pulse",
    highlights: [
      {
        area: "Pulse",
        title: "Your monthly review is clearer and easier to finish",
        description:
          "A progress ring shows how far along you are and what is left, ratings are one connected scale you can click or type 1 to 5, and each KPI or value shows when it is complete. Your answers still save as you go.",
      },
      {
        area: "Pulse",
        title: "HR sees submissions month by month",
        description:
          "Pick a month to see how many reviews are finalised, who is with which manager, what was sent back and the average score. Filter by status, search by name, and follow each review from submitted to final.",
      },
    ],
  },
  {
    id: "2026-10-07-02",
    releasedOn: "2026-10-07",
    title: "Your documents are now kept safely",
    highlights: [
      {
        area: "Documents",
        title: "Uploaded files can be opened again",
        description:
          "Policies, signed copies, training material and assessment files, onboarding documents and referral resumes are now stored in secure file storage, so they stay available after updates and open with one click. Only the people who should see a file can open it.",
      },
    ],
  },
  {
    id: "2026-10-07-01",
    releasedOn: "2026-10-07",
    title: "Changed your mind? Undo and cancel for leave and requests",
    highlights: [
      {
        area: "Approvals",
        title: "Managers can undo an approval or rejection for 24 hours",
        description:
          "If you approve or reject a request by mistake, use Undo next to it within 24 hours. It goes back to Pending and the employee is told. After 24 hours the decision is final.",
      },
      {
        area: "My requests",
        title: "Cancel an approved leave or WFH before it starts",
        description:
          "Pending requests can still be edited or deleted. Once approved you can cancel until the start date, and your balance is restored. After it has started, ask HR to cancel it; HR cancelling notifies you and your manager.",
      },
    ],
  },
  {
    id: "2026-10-06-04",
    releasedOn: "2026-10-06",
    title: "Use WebTrak on several devices at once",
    highlights: [
      {
        area: "Signing in",
        title: "Signing in on another device no longer signs you out here",
        description:
          "Your laptop, phone, browser and the desktop app each keep their own session. Signing out on one, or leaving one idle, leaves the others signed in. You are still signed out after 4 hours with no activity on that device.",
      },
    ],
  },
  {
    id: "2026-10-06-03",
    releasedOn: "2026-10-06",
    title: "Fewer unexpected sign-outs",
    highlights: [
      {
        area: "Signing in",
        title: "A brief connection drop no longer signs you out",
        description:
          "If your Wi-Fi blinks or your laptop is just waking up, WebTrak now waits and reconnects quietly instead of ending your session. You are still signed out after 4 hours of no activity.",
      },
    ],
  },
  {
    id: "2026-10-06-02",
    releasedOn: "2026-10-06",
    title: "Approve from your email, and install WebTrak",
    highlights: [
      {
        area: "Look and feel",
        title: "Smoother motion everywhere",
        description:
          "Tabs glide between sections, pages and dialogs ease in, numbers count up, loading placeholders shimmer, and a thin bar shows when a page is loading.",
      },
      {
        area: "Approvals",
        title: "Review and decide from the email",
        description:
          "Leave request emails now have a Review & decide button. It opens a small page where managers can approve, or reject with a reason, without searching through WebTrak. Approving also works straight from the notification list.",
      },
      {
        area: "App",
        title: "Install WebTrak on your phone or computer",
        description:
          "Add WebTrak to your home screen or dock to open it like an app, with shortcuts for leave, time, rooms and news. If you lose your connection, a friendly offline page and banner tell you what's happening.",
      },
    ],
  },
  {
    id: "2026-10-06-01",
    releasedOn: "2026-10-06",
    title: "Calendar sync and a roomier look",
    highlights: [
      {
        area: "Look and feel",
        title: "A cleaner dark mode",
        description:
          "Dark mode now uses soft graphite instead of pure black, so cards and borders stand out and text is easier on the eyes. Light mode got crisper edges and softer shadows.",
      },
      {
        area: "Calendar",
        title: "See WebTrak in Google or Apple Calendar",
        description:
          "On the Events page, choose Sync calendar to add your events, room bookings and approved leave to your own calendar. Every event also has an Add to calendar option.",
      },
      {
        area: "Look and feel",
        title: "More room, less clutter",
        description:
          "Pages use the width of your screen better, spacing is tighter, and buttons and keyboard focus are clearer.",
      },
    ],
  },
  {
    id: "2026-10-05-01",
    releasedOn: "2026-10-05",
    title: "Polls, forms, search and a one-screen Home",
    highlights: [
      {
        area: "Search",
        title: "Find things faster",
        description:
          "Each list now has search, category filters and pages. Announcements and forms can be filed under a category, and Cmd/Ctrl+K search now finds them too.",
      },
      {
        area: "Home",
        title: "What's happening, right under your greeting",
        description:
          "Forms to fill, upcoming events and new announcements drift across the top of Home. Hover to pause, or scroll them yourself.",
      },
      {
        area: "Announcements",
        title: "Add a poll to an announcement",
        description:
          "Ask a question with up to 10 options. People vote right in the announcement and see live results; HR, Admin and the poster can see who voted for what, and download it as a PDF.",
      },
      {
        area: "Forms",
        title: "Send a form to the people you choose",
        description:
          "Build a short form, pick who should fill it, and track who has answered. Anyone can edit their answers until it closes.",
      },
      {
        area: "Home",
        title: "Everything on one screen",
        description:
          "Home now fits your window with no scrolling. If you have more widgets than fit, use the arrows at the top to flip to the next screen. The side menu also starts collapsed.",
      },
    ],
  },
  {
    id: "2026-09-30-01",
    releasedOn: "2026-09-30",
    title: "Leave planning, shared Pulse reviews and more",
    highlights: [
      {
        area: "Leave",
        title: "Your leave, month by month",
        description:
          "See the 1.5 leaves you earn on the 1st of every month and what each coming month looks like, including leave already approved for it.",
      },
      {
        area: "Leave",
        title: "Leave for later months is no longer wrongly marked Loss of Pay",
        description:
          "Leave you apply for next month or beyond is checked against what you will have earned by then, and you can preview the result before you apply.",
      },
      {
        area: "Pulse",
        title: "Reviews reach every project manager at once",
        description:
          "Your review goes to the managers of each project you pick. They work on one shared review, and the first to submit makes it final — no separate HR approval.",
      },
      {
        area: "Pulse",
        title: "Named ratings, a reason for each, and a checklist",
        description:
          "Choose Meets Expectations, Above Expectations and so on instead of numbers, say why, and use the checklist to see exactly what is left before you submit.",
      },
      {
        area: "Meeting rooms",
        title: "Edit a booking, and bookings just work",
        description:
          "Change the time of a room booking and everyone sees it within seconds. The time-zone errors that blocked some bookings are fixed.",
      },
      {
        area: "Signing in",
        title: "Stay signed in while you work",
        description:
          "You are only signed out after 4 hours with no mouse or keyboard activity, in any tab — not because a session got old.",
      },
    ],
  },
];
