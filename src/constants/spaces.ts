import type { BoardLanes, SpaceRole, StatusCategory, TicketFilter, TicketPriority, WorkLevel } from "@/types/space";

export const SPACE_LIST_SIZE = 25;
export const SPACE_EPICS_SIZE = 100;
export const SPACE_FILE_TIMEOUT_MS = 120_000;
/** A colleague's changes show up after this long, or at once when you come back to the page. */
export const BOARD_REFRESH_MS = 45_000;
/** Whether spaces are on for me changes rarely. */
export const SPACES_FRESH_MS = 5 * 60_000;
export const TICKET_LIMITS = { title: 200, description: 20_000, comment: 10_000, nearLimit: 500, files: 20 } as const;
export const SPACE_LIMITS = { name: 120, description: 500, rowName: 40, boardName: 60 } as const;
export const TICKET_FILE_ACCEPT = ".png,.jpg,.jpeg,.webp,.gif,.pdf,.txt,.log,.json,.mp4,.webm,.mov";

export const SPACE_QUERY_KEYS = {
  all: ["spaces"] as const,
  list: ["spaces", "list"] as const,
  space: (key: string) => ["spaces", "space", key] as const,
  boards: (key: string) => ["spaces", "cards", key] as const,
  cards: (key: string, board: number, filter: TicketFilter) => ["spaces", "cards", key, board, filter] as const,
  search: (key: string, filter: TicketFilter, page: number) => ["spaces", "search", key, filter, page] as const,
  searches: (key: string) => ["spaces", "search", key] as const,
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

export type SpaceView = "board" | "list" | "people" | "settings";
export const SPACE_VIEWS: { value: SpaceView; label: string; adminOnly?: boolean }[] = [
  { value: "board", label: "Board" },
  { value: "list", label: "List" },
  { value: "people", label: "People" },
  { value: "settings", label: "Settings", adminOnly: true },
];

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export const SPACES_COPY = {
  title: "Spaces",
  description: "Boards and tickets for the projects you work on. Only a project's team can see its space.",
  create: "Create space",
  loadFailed: "Spaces couldn't be loaded",
  retry: "Try again",
  empty: "You're not in a space yet",
  emptyHint: "A manager of your project can create its space. Everyone allocated to the project is in it from then on.",
  emptyManager: "None of your projects has a space yet",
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
} as const;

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
  noFiles: "No files yet. Pictures, recordings, PDFs and text files up to 10 MB, videos up to 25 MB.",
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
  loadFailed: "This ticket can't be opened",
  loadFailedHint: "It may not exist, or you're not in its space.",
  failed: "That couldn't be saved",
  updated: (when: string) => `Changed ${when}`,
  createdAt: (when: string) => `Created ${when}`,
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

export const SPACE_SETTINGS_COPY = {
  details: "Details",
  detailsHint: "The name and key of this space.",
  keyFixed: "The key can't change any more: it is part of every ticket's name.",
  statuses: "Statuses",
  statusesHint: "The steps of your work, in order. The kind tells WebTrak when a ticket counts as finished.",
  addStatus: "Add a status",
  kind: "Kind",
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
  up: (name: string) => `Move ${name} up`,
  down: (name: string) => `Move ${name} down`,
  remove: (name: string) => `Remove ${name}`,
  name: "Name",
  save: "Save",
  saved: "Saved.",
  newRow: "the new one",
} as const;
