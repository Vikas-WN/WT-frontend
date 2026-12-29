import type { BoardLanes, SpaceRole, SprintState, StatusCategory, TicketFilter, TicketPriority, WorkLevel } from "@/types/space";

export const SPACE_LIST_SIZE = 25;
export const SPACE_EPICS_SIZE = 100;
export const SPACE_FILE_TIMEOUT_MS = 120_000;
/** Without the live connection, a colleague's changes show up after this long, or when you come back to the page. */
export const BOARD_REFRESH_MS = 45_000;
/** How long the live connection stays while the page is out of sight. */
export const SPACES_LIVE_LEAVE_MS = 60_000;
export const SPACE_LOGO_TYPES = "image/png,image/jpeg,image/webp";
export const SPACE_REPORT_FRESH_MS = 60_000;
export const SPRINT_DAYS = 14;
export const SPRINT_LIMITS = { name: 60, goal: 500, days: 60 } as const;
export const MAX_ESTIMATE = 999;
/** Whether spaces are on for me changes rarely. */
export const SPACES_FRESH_MS = 5 * 60_000;
export const TICKET_LIMITS = { title: 200, description: 20_000, comment: 10_000, nearLimit: 500, files: 20 } as const;
export const SPACE_LIMITS = { name: 120, description: 500, rowName: 40, boardName: 60 } as const;

export const SPACE_QUERY_KEYS = {
  all: ["spaces"] as const,
  list: ["spaces", "list"] as const,
  space: (key: string) => ["spaces", "space", key] as const,
  boards: (key: string) => ["spaces", "cards", key] as const,
  cards: (key: string, board: number, filter: TicketFilter) => ["spaces", "cards", key, board, filter] as const,
  search: (key: string, filter: TicketFilter, page: number) => ["spaces", "search", key, filter, page] as const,
  searches: (key: string) => ["spaces", "search", key] as const,
  backlogs: (key: string) => ["spaces", "backlog", key] as const,
  backlog: (key: string, filter: TicketFilter) => ["spaces", "backlog", key, filter] as const,
  reports: (key: string) => ["spaces", "report", key] as const,
  report: (key: string) => ["spaces", "report", key, "space"] as const,
  sprintReport: (key: string, sprint: number) => ["spaces", "report", key, sprint] as const,
  people: (key: string, q: string) => ["spaces", "people", key, q] as const,
  epics: (key: string) => ["spaces", "search", key, "epics"] as const,
  tickets: (key: string) => ["spaces", "ticket", key] as const,
  ticket: (key: string, number: number) => ["spaces", "ticket", key, number] as const,
};

export const PRIORITY_LABEL: Record<TicketPriority, string> = { P1: "P1 Critical", P2: "P2 High", P3: "P3 Medium", P4: "P4 Low" };
export const PRIORITIES = Object.keys(PRIORITY_LABEL) as TicketPriority[];
export const PRIORITY_OPTIONS = PRIORITIES.map((value) => ({ value, label: PRIORITY_LABEL[value] }));

export const SPACE_ROLE: Record<SpaceRole, { label: string; does: string }> = {
  ADMIN: { label: "Administrator", does: "Does everything, and sets up the space" },
  MEMBER: { label: "Member", does: "Creates, changes, moves and comments on tickets" },
  VIEWER: { label: "Viewer", does: "Reads" },
};
export const SPACE_ROLE_OPTIONS = (Object.keys(SPACE_ROLE) as SpaceRole[]).map((value) => ({ value, label: SPACE_ROLE[value].label }));

export const STATUS_CATEGORY: Record<StatusCategory, string> = { TODO: "To do", DOING: "In progress", DONE: "Finished" };
export const STATUS_CATEGORY_OPTIONS = (Object.keys(STATUS_CATEGORY) as StatusCategory[]).map((value) => ({ value, label: STATUS_CATEGORY[value] }));

export const WORK_LEVEL: Record<WorkLevel, string> = { EPIC: "Epic: holds other tickets", STANDARD: "Ticket", SUBTASK: "Subtask: part of a ticket" };
export const WORK_LEVEL_OPTIONS = (Object.keys(WORK_LEVEL) as WorkLevel[]).map((value) => ({ value, label: WORK_LEVEL[value] }));

export const LANES_LABEL: Record<BoardLanes, string> = { NONE: "No lanes", ASSIGNEE: "By person", PRIORITY: "By priority", EPIC: "By epic" };
export const LANES_OPTIONS = (Object.keys(LANES_LABEL) as BoardLanes[]).map((value) => ({ value, label: LANES_LABEL[value] }));

export const DUE_OPTIONS: { value: TicketFilter["due"]; label: string }[] = [
  { value: "overdue", label: "Overdue" },
  { value: "week", label: "Due within 7 days" },
];

export const SPRINT_OPTIONS: { value: TicketFilter["sprint"]; label: string }[] = [
  { value: "active", label: "In a running sprint" },
  { value: "none", label: "In no open sprint" },
];

export type SpaceView = "board" | "backlog" | "list" | "reports" | "people" | "settings";
export const SPACE_VIEWS: { value: SpaceView; label: string; adminOnly?: boolean }[] = [
  { value: "board", label: "Board" },
  { value: "backlog", label: "Sprints & backlog" },
  { value: "list", label: "List" },
  { value: "reports", label: "Reports" },
  { value: "people", label: "People" },
  { value: "settings", label: "Settings", adminOnly: true },
];

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export const SPACES_COPY = {
  title: "Spaces",
  description: "Boards, tickets and sprints, one space for each project.",
  descriptionClient: "The projects we work on for you.",
  emptyClient: "No space is open for you right now",
  emptyClientHint: "Your access follows your project. If you expected to see one, ask your contact at WebKnot.",
  find: "Find a space",
  noneFound: "No space with this name",
  openLabel: "Open",
  mineLabel: "Yours",
  create: "Create space",
  loadFailed: "Spaces couldn't be loaded",
  retry: "Try again",
  empty: "You're not in a space yet",
  emptyHint: "A project manager or WebTrak administrator can create a space. Everyone allocated to the project is in it from then on.",
  emptyManager: "No spaces yet",
  emptyManagerHint: "Create one, and everyone allocated to the project is in it at once.",
  off: "Spaces are not switched on for your projects",
  offHint: "They are being tried with a few projects first.",
  open: (count: number) => plural(count, "open ticket", "open tickets"),
  mine: (count: number) => `${count} yours`,
  lastActivity: (when: string) => `Last change ${when}`,
  created: "The space is ready. Your project's team is already in it.",
  project: "Project",
  pickProject: "Choose a project",
  name: "Name",
  key: "Key",
  keyHint: (key: string) => `Every ticket's name starts with it: ${key || "KEY"}-1. It can't change after the first ticket.`,
  keyWrong: "2 to 10 letters and numbers, starting with a letter.",
  about: "What is it for?",
  administers: "Administrator",
  failed: "That didn't work. Please try again.",
} as const;

export const SPACE_COPY = {
  notFound: "This space can't be opened",
  notFoundHint: "It doesn't exist, or you're not in it. If you should be, ask the project's manager.",
  back: "All spaces",
  views: "Parts of this space",
  newTicket: "New ticket",
  board: "Board",
  addBoard: "Add a board",
  editBoard: "Board settings",
  refresh: "Refresh",
  search: "Search tickets",
  readOnly: "You can read this space, but not change it.",
  loadFailed: "The tickets couldn't be loaded",
  noMatches: "No ticket fits this filter",
  clearFilters: "Clear filters",
  noTickets: "No tickets yet",
  noTicketsHint: "Write down the first thing that has to be done.",
  noColumns: "This board has no columns with a status",
  count: (count: number) => plural(count, "ticket", "tickets"),
  viewers: (count: number) => (count === 1 ? "Only you are here now" : `${count} people are here now`),
  assigned: (name: string) => `Tickets of ${name}`,
} as const;

export const PICKER_COPY = {
  search: "Search by name",
  nobody: "Nobody",
  none: "Nobody found",
  morePeople: (total: number) => `Type a name to find any of the ${total} people.`,
  pick: (label: string, name: string) => `${label}: ${name}`,
} as const;

export const QUICK_ADD_COPY = {
  open: "Add a ticket",
  label: "Title of the new ticket",
  hint: "Type a title, then Enter",
} as const;

export const SPRINT_STATE: Record<SprintState, string> = { PLANNED: "Planned", ACTIVE: "Running", CLOSED: "Ended" };

export const SPRINT_COPY = {
  word: "Sprint",
  field: "Sprint",
  none: "Backlog",
  backlog: "Backlog",
  sprints: "Sprints",
  sprintsHint: "What the team works on now and next, each with a first and a last day.",
  noSprints: "No sprint is planned yet.",
  noSprintsAdmin: "Plan the first one, then drag tickets from the backlog into it.",
  backlogHint: "Work that is in no sprint yet, the most important on top.",
  overdue: (count: number) => `${count} overdue`,
  overdueHint: "Not finished, and the day it was due is over. Select to show only these.",
  estimate: "Estimate",
  estimateHint: "Points: 0 to 999, in steps of 0.5.",
  noEstimate: "No estimate",
  points: (points: number) => `${points} ${points === 1 ? "point" : "points"}`,
  progress: (done: number, total: number) => `${done} of ${total} finished`,
  create: "Plan a sprint",
  createHint: "Drag tickets into it, then start it.",
  edit: "Edit the sprint",
  editShort: "Edit",
  remove: "Remove",
  removeTitle: (name: string) => `Remove “${name}”?`,
  removeHint: "Its tickets go back to the backlog.",
  start: "Start sprint",
  startTitle: (name: string) => `Start “${name}”`,
  startHint: "From now on the reports compare what gets done with what is in the sprint at this moment.",
  startEmpty: "Put at least one ticket into it first.",
  end: "End sprint",
  endTitle: (name: string) => `End “${name}”`,
  endDone: (done: number, total: number) => `${done} of ${plural(total, "ticket is", "tickets are")} finished.`,
  endRest: "Unfinished tickets go to",
  name: "Name",
  goal: "Goal",
  goalHint: "What should be reached? Optional.",
  from: "First day",
  to: "Last day",
  save: "Save",
  saved: "Sprint saved.",
  started: "The sprint is running.",
  ended: "The sprint has ended. Its report is ready.",
  removed: "Sprint removed.",
  tooLong: "A sprint lasts 2 to 60 days.",
  daysLeft: (days: number) => (days < 0 ? `${plural(-days, "day", "days")} over` : days === 0 ? "Last day" : `${plural(days, "day", "days")} left`),
  actions: (name: string) => `More for ${name}`,
  empty: "Drag tickets from the backlog here.",
  emptyBacklog: "Nothing waits here. New tickets land here until they go into a sprint.",
  more: (shown: number, total: number) => `The first ${shown} of ${total}. Use a filter or the list to see the others.`,
  moveTicket: (name: string) => `Move ${name}`,
  moveTo: "Move to",
  toTop: "To the top",
  toBottom: "To the bottom",
  moved: (name: string, to: string) => `${name} is now in ${to}.`,
  collapse: (name: string) => `Show or hide ${name}`,
  failed: "The ticket couldn't be moved",
} as const;

export const REPORT_COPY = {
  loadFailed: "The reports couldn't be loaded",
  measure: "Count by",
  tickets: "Tickets",
  points: "Points",
  open: "Open now",
  finishedLately: "Finished in 4 weeks",
  usual: "Usual time to finish",
  usualHint: "Half of the tickets of the last 12 weeks were finished within this time after they were created.",
  most: "Nearly always within",
  mostHint: "85 of 100 tickets were finished within this time.",
  days: (days: number) => plural(Math.round(days * 10) / 10, "day", "days"),
  underADay: "Under a day",
  nothing: "–",
  burndown: "Sprint, day by day",
  burndownHint: "What was left at the end of each day, beside a steady pace over the working days.",
  noSprint: "No sprint has started yet",
  noSprintHint: "Plan one in the backlog. Its report builds itself from the first day.",
  toBacklog: "Open the backlog",
  left: "Left",
  steady: "Steady pace",
  committed: "Planned",
  added: "Added",
  removed: "Taken out",
  done: "Finished",
  results: "Sprint after sprint",
  resultsHint: "How much was planned at the start, and how much was finished.",
  noResults: "Shows up once the first sprint has ended.",
  flow: "New and finished",
  flowHint: "Tickets per week, for the last 12 weeks.",
  created: "New",
  finished: "Finished",
  weekOf: (day: string) => `Week of ${day}`,
  statuses: "Where open work is",
  people: "Who has how much",
  peopleHint: "Open tickets per person.",
  epics: "Epics",
  noEpics: "No open epics.",
  noOpen: "No open tickets.",
  nobody: "Nobody",
  table: "Show as a table",
  day: "Day",
  week: "Week",
  sprint: "Sprint",
  chart: (title: string) => `${title}. The same numbers are in the table below it.`,
  progress: (done: number, total: number) => `${done} of ${total}`,
} as const;

export type ReportMeasure = "tickets" | "points";
export const REPORT_MEASURES: { value: ReportMeasure; label: string }[] = [
  { value: "tickets", label: REPORT_COPY.tickets },
  { value: "points", label: REPORT_COPY.points },
];
/** The flow chart reaches back this many weeks for the "lately" figure. */
export const REPORT_LATELY_WEEKS = 4;

export const PROJECT_SPACE_COPY = {
  title: "Space",
  open: "Open the space",
  openOf: (project: string) => `Open the space of ${project}`,
  createOf: (project: string) => `Create a space for ${project}`,
  create: "Create its space",
  none: "This project has no space yet.",
  noneHint: "Boards, tickets and sprints for the project's team.",
} as const;

export const SPACE_LOGO_COPY = {
  change: "Change the logo",
  choose: "Choose a picture",
  remove: "Remove the logo",
  crop: "Place your logo in the circle",
  saved: "Logo saved.",
  removed: "Logo removed.",
} as const;

export const SYMBOL_COPY = { auto: "Auto", search: "Search icons", none: "No matching icons", useAuto: "Use the automatic icon" } as const;

export const FILTER_COPY = {
  button: "Filter",
  people: "Who",
  mine: "Mine",
  unassigned: "Nobody",
  types: "Work type",
  priorities: "Priority",
  statuses: "Status",
  epics: "Epic",
  due: "Due",
  sprint: "Sprint",
  findPerson: "Find someone",
  clear: "Clear all",
  saved: "Saved filters",
  none: "No saved filters yet",
  save: "Save this filter",
  saveHint: "Set a filter first, then save it here.",
  name: "Name",
  share: "Everyone in this space can use it",
  shared: "Shared",
  remove: (name: string) => `Remove the filter ${name}`,
  savedDone: "Filter saved.",
} as const;

export const BOARD_COPY = {
  label: (name: string) => `Board ${name}`,
  limit: (count: number, limit: number) => `${count} of ${limit}`,
  over: "More cards than this column should hold",
  more: (shown: number, total: number) => `The first ${shown} of ${total}. Use a filter or the list to see the others.`,
  empty: "Nothing here",
  notAllowed: "Not allowed from this status",
  add: (column: string) => `New ticket in ${column}`,
  actions: (name: string) => `Move ${name}`,
  moveTo: "Move to",
  top: "To the top",
  up: "One up",
  down: "One down",
  bottom: "To the bottom",
  moved: (name: string, column: string) => `${name} moved to ${column}.`,
  placed: (name: string) => `${name} has a new place.`,
  failed: "The card couldn't be moved",
  unassigned: "Nobody",
  noEpic: "No epic",
  overdue: "Overdue",
  estimate: (points: number) => `Estimate: ${points}`,
  due: (date: string) => `Due ${date}`,
  subtasks: (done: number, all: number) => `${done} of ${all} subtasks finished`,
  comments: (count: number) => plural(count, "comment", "comments"),
  files: (count: number) => plural(count, "file", "files"),
  lane: (label: string, count: number) => `${label}, ${plural(count, "ticket", "tickets")}`,
} as const;

export const TICKET_COPY = {
  create: "New ticket",
  createAction: "Create ticket",
  created: (name: string) => `${name} created.`,
  open: "Open",
  type: "Work type",
  title: "Title",
  titleHint: "What has to be done?",
  editTitle: "Change the title",
  description: "Description",
  addDescription: "Add a description",
  noDescription: "No description yet.",
  editDescription: "Edit",
  descriptionHint: "Describe it. Type @ to mention someone.",
  status: "Status",
  priority: "Priority",
  assignee: "Assignee",
  nobody: "Nobody",
  giveToMe: "Give it to me",
  reporter: "Created by",
  parent: "Epic",
  partOf: "Part of",
  noParent: "No epic",
  start: "Start date",
  due: "Due date",
  save: "Save",
  cancel: "Cancel",
  close: "Close",
  copyLink: "Copy link",
  linkCopied: "Link copied.",
  watch: "Watch",
  unwatch: "Stop watching",
  watchers: (count: number) => plural(count, "person watches", "people watch"),
  children: "Tickets in this epic",
  subtasks: "Subtasks",
  addSubtask: "Add a subtask",
  addChild: "Add a ticket to this epic",
  noChildren: "None yet.",
  none: "None.",
  files: "Files",
  addFile: "Add files",
  dropFiles: "Drop files here, or choose them",
  fileRules: "Pictures, PDFs and text files up to 10 MB, videos up to 25 MB.",
  sending: "Uploading…",
  tooManyFiles: (most: number) => `A ticket can hold up to ${most} files.`,
  details: "Details",
  removeFile: (name: string) => `Remove ${name}`,
  removeFileTitle: "Remove this file?",
  removeFileHint: "It is deleted for everyone and can't be brought back.",
  comments: "Comments",
  noComments: "No comments yet.",
  commentHint: "Write a comment. Type @ to mention someone.",
  comment: "Comment",
  edited: "edited",
  edit: "Edit",
  remove: "Delete",
  removeComment: "Delete this comment?",
  removeCommentHint: "It can't be brought back.",
  history: "History",
  activity: "Comments and history",
  more: "More",
  loadFailed: "This ticket can't be opened",
  loadFailedHint: "It may not exist, or you're not in its space.",
  failed: "That couldn't be saved",
  updated: (when: string) => `Changed ${when}`,
  createdAt: (when: string) => `Created ${when}`,
} as const;

/** Why a file can't be added to a ticket. */
export const TICKET_FILE_PROBLEM = {
  type: (name: string) => `${name} can't be added. ${TICKET_COPY.fileRules}`,
  empty: (name: string) => `${name} is empty.`,
  size: (name: string, most: number) => `${name} is larger than ${most} MB.`,
} as const;

/** A line of the history: what someone did. */
export const TICKET_CHANGE: Record<string, (before: string | null, after: string | null) => string> = {
  created: () => "created the ticket",
  title: (_, after) => `changed the title to “${after}”`,
  description: () => "changed the description",
  status: (before, after) => `moved it from ${before} to ${after}`,
  priority: (before, after) => `changed the priority from ${before} to ${after}`,
  assignee: (before, after) => (after ? `gave it to ${after}` : `took it from ${before}`),
  work_type: (before, after) => `changed the work type from ${before} to ${after}`,
  parent: (before, after) => (after ? `put it under ${after}` : `took it out of ${before}`),
  sprint: (before, after) => (after ? `moved it to ${after}` : `moved it from ${before} to the backlog`),
  estimate: (before, after) => (after ? `estimated it at ${after}` : `removed the estimate ${before}`),
  start_date: (_, after) => (after ? `set the start date to ${after}` : "removed the start date"),
  due_date: (_, after) => (after ? `set the due date to ${after}` : "removed the due date"),
  file_added: (_, after) => `added the file ${after}`,
  file_removed: (before) => `removed the file ${before}`,
};
export const TICKET_CHANGE_OTHER = "changed the ticket";

export const PEOPLE_COPY = {
  hint: "The project's managers and team are here because of their allocation. Someone else can be named by an administrator. People who have left the project can still read.",
  add: "Name someone",
  addHint: "They don't need to be allocated to the project.",
  hintForClient: "The people who work on your project, and your colleagues who can see it.",
  hintClients: "People of the client are invited and allocated by HR, under Clients.",
  client: "Client",
  fromClient: "From the client, allocated to the project",
  clientDoes: "Creates, comments on and moves tickets. Never sees what is for the team only.",
  named: "Named",
  allocated: "From the project",
  role: (name: string) => `Role of ${name}`,
  remove: "Remove",
  removeTitle: (name: string) => `Take ${name} off this space?`,
  removeHint: "If they are allocated to the project, they stay in the space with the role that gives them.",
  newRole: "Role",
  leave: "Leave the space",
  leaveTitle: "Leave this space?",
  leaveHint: "If you are allocated to the project, you stay in the space with the role that gives you. Otherwise you can't open it any more.",
  saved: "Saved.",
} as const;

/** Who may read a comment or a file. */
export const AUDIENCE_COPY = {
  label: "Who can read this",
  team: "Team only",
  client: "Client can read",
  teamHint: "The client doesn't see it, nor that it is there.",
  clientHint: "The client sees it too.",
} as const;
export const AUDIENCE_OPTIONS = [
  { value: "team", label: AUDIENCE_COPY.team },
  { value: "client", label: AUDIENCE_COPY.client },
];

export const CLIENT_ACCESS_COPY = {
  title: "Client access",
  hint: "Whether people of the client can open this space. HR invites and allocates them, under Clients.",
  on: "On.",
  off: "Off.",
  count: (count: number) => (count === 1 ? "1 person of the client is allocated today." : `${count} people of the client are allocated today.`),
  open: "Let clients in",
  close: "Switch off",
  facts: [
    "They see every ticket with its title, description, status, dates and history, and the team's names and photos.",
    "Comments and files are for the team only, until somebody chooses “Client can read”. That includes everything written before.",
    "They create tickets, change their own, comment, add files and move tickets. They don't plan sprints or change settings.",
  ],
  openTitle: "Let the client into this space?",
  openHint: "Everyone of the client who is allocated to the project sees all its tickets, also the old ones. Read through titles and descriptions first. Comments and files so far stay with the team.",
  closeTitle: "Switch off client access?",
  closeHint: "People of the client can't open this space any more, from this moment. What they wrote stays.",
  opened: "People of the client can open this space now.",
  closed: "Client access is off.",
} as const;

export const SPACE_SETTINGS_COPY = {
  details: "Details",
  detailsHint: "The name and key of this space.",
  keyFixed: "The key can't change any more: it is part of every ticket's name.",
  statuses: "Statuses",
  statusesHint: "The steps of your work, in order. The kind tells WebTrak when a ticket counts as finished.",
  addStatus: "Add a status",
  kind: "Kind",
  priorities: "Priority symbols",
  prioritiesHint: "What stands beside each priority. Auto shows the usual arrow.",
  iconFor: (priority: string) => `Symbol for ${priority}`,
  restrict: "Only allow the moves I choose",
  restrictHint: "Off: a ticket can go from any status to any other.",
  movesFrom: "From",
  movesTo: "to",
  types: "Work types",
  typesHint: "What a ticket can be. A type that is in use can be renamed, but not removed.",
  addType: "Add a work type",
  level: "Level",
  icon: "Icon",
  boards: "Boards",
  boardsHint: "Several views of the same tickets. Removing a board never removes a ticket.",
  removeBoard: "Remove board",
  removeBoardTitle: (name: string) => `Remove the board “${name}”?`,
  removeBoardHint: "Only this view goes. Its tickets stay in the space.",
  boardName: "Name of the board",
  lanes: "Lanes",
  columns: "Columns",
  addColumn: "Add a column",
  column: "Column",
  limit: "Card limit",
  limitHint: "None",
  shows: "Only show",
  showsHint: "Leave everything unticked to show all tickets.",
  notShown: (names: string) => `Not on this board: ${names}`,
  parts: "Parts of the settings",
  general: "General",
  workflow: "Workflow",
  up: (name: string) => `Move ${name} up`,
  down: (name: string) => `Move ${name} down`,
  remove: (name: string) => `Remove ${name}`,
  name: "Name",
  save: "Save",
  saved: "Saved.",
  newRow: "the new one",
} as const;

export const DELETE_SPACE_COPY = {
  title: "Delete this space",
  hint: "For a space nobody needs any more. There is no undo.",
  stays: "The project, its team and logged time stay.",
  button: "Delete space",
  question: (name: string) => `Delete “${name}” for good?`,
  gone: "All its tickets, comments, files, boards and sprints are deleted for everyone. Nobody can bring them back.",
  type: (key: string) => `Type ${key} to confirm`,
  done: "The space was deleted.",
} as const;

export const SPACE_SETTINGS_PARTS = [
  { value: "general", label: SPACE_SETTINGS_COPY.general },
  { value: "workflow", label: SPACE_SETTINGS_COPY.workflow },
  { value: "boards", label: SPACE_SETTINGS_COPY.boards },
];
