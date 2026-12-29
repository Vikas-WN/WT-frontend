export type SpaceRole = "ADMIN" | "MEMBER" | "VIEWER";
export type TicketPriority = "P1" | "P2" | "P3" | "P4";
export type WorkLevel = "EPIC" | "STANDARD" | "SUBTASK";
export type StatusCategory = "TODO" | "DOING" | "DONE";
export type BoardLanes = "NONE" | "ASSIGNEE" | "PRIORITY" | "EPIC";

/** Which tickets to show. Within one field any value fits; all fields together must fit. */
export interface TicketFilter {
  q: string;
  /** Given to whoever is looking. */
  mine: boolean;
  unassigned: boolean;
  assignees: number[];
  types: number[];
  statuses: number[];
  priorities: TicketPriority[];
  /** Numbers of epics. */
  epics: number[];
  due: "" | "overdue" | "week";
  /** In a sprint that runs now, or in none that is open. */
  sprint: "" | "active" | "none";
  sprints: number[];
}

export interface SpacePerson {
  user_id: number;
  name: string;
  /** Null for someone from a client. */
  email: string | null;
  emp_id: string | null;
  /** From the client, not a colleague. */
  client?: boolean;
}

export interface SpaceMember extends SpacePerson {
  role: SpaceRole;
  /** Named by hand, not from the project's allocation. */
  named: boolean;
}

export interface SpaceCard {
  logo_version?: string | null;
  key: string;
  name: string;
  description: string | null;
  project_id: number;
  project_code: string;
  project_name: string;
  role: SpaceRole;
  open_tickets: number;
  my_tickets: number;
  last_activity_at: string;
}

export interface SpaceProjectChoice {
  project_id: number;
  project_code: string;
  project_name: string;
  key: string;
}

export interface SpaceList {
  enabled: boolean;
  spaces: SpaceCard[];
  can_create: SpaceProjectChoice[];
}

export interface SpaceStatus {
  symbol?: string | null;
  id: number;
  name: string;
  category: StatusCategory;
}

export interface SpaceWorkType {
  id: number;
  name: string;
  level: WorkLevel;
  icon: string;
}

export interface BoardColumn {
  id: number;
  name: string;
  card_limit: number | null;
  statuses: number[];
}

export interface SpaceBoard {
  id: number;
  name: string;
  lanes: BoardLanes;
  filter: TicketFilter;
  columns: BoardColumn[];
}

export interface SavedTicketFilter {
  id: number;
  name: string;
  shared: boolean;
  mine: boolean;
  filter: TicketFilter;
}

export interface Space {
  logo_version?: string | null;
  priority_icons?: Partial<Record<TicketPriority, string>>;
  key: string;
  name: string;
  description: string | null;
  project_id: number;
  project_name: string;
  /** What is newer than this comes over the live connection. */
  revision: number;
  /** The first 200, administrators first. */
  members: SpaceMember[];
  people_total: number;
  /** The open ones and the last few that ended. */
  sprints: Sprint[];
  /** My own user id. */
  me: number;
  role: SpaceRole;
  /** I am from the client myself. */
  as_client: boolean;
  /** People of the client may come in. */
  clients_allowed: boolean;
  /** How many of them are allocated to the project today. */
  clients: number;
  key_can_change: boolean;
  restrict_moves: boolean;
  /** Allowed moves, from status to status. Only counts when moves are restricted. */
  moves: [number, number][];
  statuses: SpaceStatus[];
  work_types: SpaceWorkType[];
  boards: SpaceBoard[];
  filters: SavedTicketFilter[];
}

export type SprintState = "PLANNED" | "ACTIVE" | "CLOSED";

export interface Sprint {
  id: number;
  name: string;
  goal: string | null;
  state: SprintState;
  start_date: string | null;
  end_date: string | null;
  started_at: string | null;
  closed_at: string | null;
}

export interface TicketRef {
  number: number;
  title: string;
  work_type_id: number;
  status_id: number;
  sprint_id: number | null;
}

export interface TicketCard extends TicketRef {
  version: number;
  priority: TicketPriority;
  assignee: SpacePerson | null;
  parent: TicketRef | null;
  due_date: string | null;
  updated_at: string;
  comments: number;
  files: number;
  subtasks: number;
  subtasks_done: number;
  estimate: number | null;
  /** The order on boards and in the backlog: compared letter by letter. */
  rank: string;
}

export interface BoardView {
  cards: TicketCard[];
  /** How many tickets each status really has: a long column is not sent whole. */
  totals: Record<string, number>;
  revision: number;
}

/** The tickets of one open sprint, or without a sprint the backlog. */
export interface PlanSection {
  sprint_id: number | null;
  cards: TicketCard[];
  total: number;
  points: number;
  done: number;
  points_done: number;
  /** Overdue: not finished, and the day it was due is over. */
  late: number;
}

export interface Backlog {
  sections: PlanSection[];
  revision: number;
}

export interface Amount {
  tickets: number;
  points: number;
}

export interface BurndownDay {
  day: string;
  ideal_tickets: number;
  ideal_points: number;
  /** Null: this day is still to come. */
  left: Amount | null;
  scope: Amount | null;
}

export interface SprintReport {
  sprint: Sprint;
  committed: Amount;
  added: Amount;
  removed: Amount;
  done: Amount;
  left: Amount;
  days: BurndownDay[];
}

export interface SpaceReport {
  results: { sprint_id: number; name: string; committed: Amount; done: Amount }[];
  weeks: { week: string; created: number; finished: number }[];
  statuses: { status_id: number; tickets: number; points: number }[];
  people: { person: SpacePerson | null; tickets: number; points: number }[];
  epics: { epic: TicketRef; total: number; done: number }[];
  /** Days from creating to finishing: half took at most the first, 85% the second. */
  usual_days: number | null;
  most_days: number | null;
}

/** Who has the space open now. */
export interface SpaceViewers {
  count: number;
  people: SpacePerson[];
}

export interface TicketPage {
  items: TicketCard[];
  total: number;
}

export interface TicketComment {
  id: number;
  author: SpacePerson;
  body: string;
  /** Hidden from people of the client. */
  team_only: boolean;
  created_at: string;
  edited_at: string | null;
}

export interface TicketFile {
  id: number;
  name: string;
  ref: string;
  content_type: string;
  size_bytes: number;
  team_only: boolean;
  uploaded_by: SpacePerson;
  created_at: string;
}

export interface TicketChange {
  id: number;
  actor: SpacePerson;
  field: string;
  before: string | null;
  after: string | null;
  created_at: string;
}

export interface Ticket extends TicketCard {
  description: string;
  reporter: SpacePerson;
  start_date: string | null;
  created_at: string;
  done_at: string | null;
  children: TicketRef[];
  comment_list: TicketComment[];
  file_list: TicketFile[];
  history: TicketChange[];
  watchers: SpacePerson[];
}

// ---- what is sent ----

export interface SpaceInput {
  priority_icons?: Partial<Record<TicketPriority, string>>;
  project_id: number;
  key: string;
  name: string;
  description: string;
}

/** Only what changes. */
export type SpaceChanges = Partial<Omit<SpaceInput, "project_id"> & { clients_allowed: boolean }>;

export interface TicketInput {
  title: string;
  description: string;
  work_type_id: number;
  status_id?: number;
  priority: TicketPriority;
  assignee_id: number | null;
  parent: number | null;
  due_date: string | null;
  sprint_id?: number | null;
  estimate?: number | null;
}

/** Only what changes. */
export type TicketChanges = Partial<{
  title: string;
  description: string;
  work_type_id: number;
  status_id: number;
  priority: TicketPriority;
  assignee_id: number | null;
  parent: number | null;
  start_date: string | null;
  due_date: string | null;
  sprint_id: number | null;
  estimate: number | null;
}>;

/** Where a card was dropped: before or after another one. */
export interface CardPlace {
  before?: number;
  after?: number;
}

export interface CardMove extends CardPlace {
  number: number;
  status_id: number;
}

/** Tickets on their way into a sprint, or without one into the backlog. */
export interface PlanMove extends CardPlace {
  tickets: number[];
  sprint_id: number | null;
}

export interface SprintInput {
  name: string;
  goal: string;
  start_date: string | null;
  end_date: string | null;
}

export interface WorkflowInput {
  statuses: { symbol?: string | null; id?: number; name: string; category: StatusCategory }[];
  restrict_moves: boolean;
  /** Places in the list of statuses, because a new status has no id yet. */
  moves: [number, number][];
}

export interface WorkTypeInput {
  id?: number;
  name: string;
  level: WorkLevel;
  icon: string;
}

export interface BoardInput {
  name: string;
  lanes: BoardLanes;
  filter: TicketFilter;
  columns: { name: string; card_limit: number | null; statuses: number[] }[];
}

export interface SavedFilterInput {
  name: string;
  shared: boolean;
  filter: TicketFilter;
}
