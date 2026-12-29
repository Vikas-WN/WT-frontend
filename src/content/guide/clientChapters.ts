import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { GuideChapter } from "@/content/guide/guideContent";

/** The help for people of a client, who have a space and nothing else. Nobody else sees these pages. */
export const CLIENT_CHAPTERS: GuideChapter[] = [
  {
    id: "client-start",
    audience: "client",
    title: "Your space",
    summary: "A space is where the team at WebKnot works on your project. You see the same tickets as they do.",
    relatedHref: DASHBOARD_ROUTES.spaces,
    steps: [
      { title: "Sign in", body: "Choose “Continue with Google” and use the Google account of the address your invitation was sent to. There is no separate password." },
      { title: "Find your project", body: "WebTrak opens your space at once. If you follow several projects, choose one at the top, beside the logo." },
      { title: "Look around", body: "Board shows the tickets by status, Sprints & backlog what is planned when, List lets you search everything, and Reports shows how the work goes." },
      { title: "How long you have access", body: "Access follows your project. When the project or your part in it ends, the space closes by itself. Your contact at WebKnot can extend it." },
    ],
  },
  {
    id: "client-tickets",
    audience: "client",
    title: "Create and follow a ticket",
    summary: "A ticket is one piece of work: something to build, a question or a problem.",
    steps: [
      { title: "Create one", body: "Select “New ticket”. A short title and a few sentences are enough: what you did, what you expected and what happened instead.", tip: "One problem for each ticket. It is easier to follow, and it is finished sooner." },
      { title: "Say how urgent it is", body: "P1 is for something that stops your work, P4 for something that can wait. Most tickets are P3." },
      { title: "Add a picture or a file", body: "Open the ticket and drop the file on it, or select “Add files”." },
      { title: "Change it later", body: "You can change the text, priority and dates of tickets you created. On the others, write a comment." },
      { title: "Move it on", body: "Drag a ticket to another column, or choose another status in it. For example, when you have checked something and it works." },
      { title: "Follow it", body: "You hear about tickets you created or commented on. “Watch” adds another one, “Stop watching” ends it." },
    ],
  },
  {
    id: "client-talk",
    audience: "client",
    title: "Talk with the team",
    summary: "Comments keep the conversation where the work is.",
    steps: [
      { title: "Comment", body: "Open a ticket and write under “Comments”. The whole team of the project can read it, and your own colleagues in the space." },
      { title: "Mention someone", body: "Type @ and a name. That person gets a message." },
      { title: "What the team keeps to itself", body: "The team can write notes that only they see. If you are missing an answer, ask in a comment." },
    ],
  },
  {
    id: "client-settings",
    audience: "client",
    title: "Notifications and settings",
    summary: "Decide how WebTrak looks and when it writes to you.",
    relatedHref: DASHBOARD_ROUTES.settings,
    steps: [
      { title: "The bell", body: "News about your tickets collects behind the bell at the top. Select one to open its ticket." },
      { title: "Emails", body: "You can get an email when a ticket is given to you or someone mentions you. Switch it on or off in Settings, under Notifications." },
      { title: "Look, date and time", body: "Choose a light or dark look, your time zone and how dates are written, in Settings." },
    ],
  },
  {
    id: "client-help",
    audience: "client",
    title: "If something doesn't work",
    summary: "The usual reasons, and who can help.",
    steps: [
      { title: "“Your Google account is not registered”", body: "You are signed in to Google with another address than the one that was invited. Choose the right account, or ask your contact at WebKnot to invite this one." },
      { title: "“No space is open for you right now”", body: "Your time on the project has ended or hasn't started, or the space is closed to clients at the moment. Your contact at WebKnot can tell you." },
      { title: "A colleague needs access", body: "Ask your contact at WebKnot to invite them. Please don't share your account." },
    ],
  },
];
