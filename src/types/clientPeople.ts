export type ClientAllocationState = "NOW" | "LATER" | "ENDED";

export interface ClientAllocation {
  id: number;
  project_id: number;
  project_name: string;
  start_date: string;
  /** The last day; null: until further notice. */
  end_date: string | null;
  state: ClientAllocationState;
  /** The project's space, when it has one, and whether it lets clients in. */
  space_key: string | null;
  space_open: boolean;
}

export interface ClientPerson {
  user_id: number;
  name: string;
  email: string;
  client_id: number;
  client_name: string;
  active: boolean;
  /** Null: has not signed in yet. */
  last_seen: string | null;
  allocations: ClientAllocation[];
}

export interface ClientPeople {
  people: ClientPerson[];
  /** What can be chosen: active clients with an active project, and those projects. */
  clients: { client_id: number; name: string }[];
  projects: { project_id: number; project_name: string; client_id: number }[];
}

export interface ClientAllocationInput {
  project_id: number;
  start_date: string;
  end_date: string | null;
}

export interface ClientPersonInput {
  name: string;
  email: string;
  client_id: number;
  allocation: ClientAllocationInput | null;
  invite: boolean;
}
