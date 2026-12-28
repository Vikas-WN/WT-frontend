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
}

export interface SpacePerson {
  user_id: number;
  name: string;
  email: string | null;
  emp_id: string | null;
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
  project_name: string;
  role: SpaceRole;
  open_tickets: number;
  my_tickets: number;
  last_activity_at: string;
}

export interface SpaceProjectChoice {
  project_id: number;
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
  project_name: string;
  /** My own user id. */
  me: number;
  role: SpaceRole;
  key_can_change: boolean;
  restrict_moves: boolean;
  /** Allowed moves, from status to status. Only counts when moves are restricted. */
  moves: [number, number][];
  statuses: SpaceStatus[];
  work_types: SpaceWorkType[];
  boards: SpaceBoard[];
  members: SpaceMember[];
  filters: SavedTicketFilter[];
}

export interface TicketRef {
  number: number;
  title: string;
  work_type_id: number;
  status_id: number;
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
}

export interface BoardView {
  cards: TicketCard[];
  /** How many tickets each status really has: a long column is not sent whole. */
  totals: Record<string, number>;
}

export interface TicketPage {
  items: TicketCard[];
  total: number;
}

export interface TicketComment {
  id: number;
  author: SpacePerson;
  body: string;
  created_at: string;
  edited_at: string | null;
}

export interface TicketFile {
  id: number;
  name: string;
  ref: string;
  content_type: string;
  size_bytes: number;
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

export interface TicketInput {
  title: string;
  description: string;
  work_type_id: number;
  status_id?: number;
  priority: TicketPriority;
  assignee_id: number | null;
  parent: number | null;
  due_date: string | null;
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
