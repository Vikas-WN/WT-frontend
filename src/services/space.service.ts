import { endpoints } from "@/api/endpoints";
import { apiClient, type ApiEnvelope } from "@/api/httpClient";
import { SPACE_FILE_TIMEOUT_MS, SPACE_LIST_SIZE } from "@/constants/spaces";
import type {
  Backlog,
  BoardInput,
  BoardView,
  CardMove,
  PlanMove,
  SavedFilterInput,
  Space,
  SpaceChanges,
  SpaceInput,
  SpaceList,
  SpaceMember,
  SpaceReport,
  SpaceRole,
  SprintInput,
  SprintReport,
  Ticket,
  TicketCard,
  TicketChanges,
  TicketFilter,
  TicketInput,
  TicketPage,
  WorkflowInput,
  WorkTypeInput,
} from "@/types/space";

const json = (body: object) => ({ body: JSON.stringify(body), contentType: "application/json" }) as const;
const space = endpoints.spaces.byKey;
const ticket = (key: string, number: number) => `${space(key)}/tickets/${number}`;

export const spaceService = {
  logo: (key: string, file: File | null) => {
    const path = `${space(key)}/logo`;
    if (!file) return apiClient.delete<ApiEnvelope<Space>>(path);
    const body = new FormData();
    body.append("file", file);
    return apiClient.put<ApiEnvelope<Space>>(path, { body, timeoutMs: SPACE_FILE_TIMEOUT_MS });
  },
  list: () => apiClient.get<ApiEnvelope<SpaceList>>(endpoints.spaces.base),
  create: (input: SpaceInput) => apiClient.post<ApiEnvelope<Space>>(endpoints.spaces.base, json(input)),
  get: (key: string) => apiClient.get<ApiEnvelope<Space>>(space(key)),
  update: (key: string, changes: SpaceChanges) => apiClient.patch<ApiEnvelope<Space>>(space(key), json(changes)),

  /** `confirm`: the key as the person typed it. */
  remove: (key: string, confirm: string) => apiClient.delete<ApiEnvelope<null>>(space(key), { query: { confirm } }),

  setMember: (key: string, userId: number, role: SpaceRole) => apiClient.put<ApiEnvelope<Space>>(`${space(key)}/members/${userId}`, json({ role })),
  /** Empty when it was me and I can no longer see the space. */
  removeMember: (key: string, userId: number) => apiClient.delete<ApiEnvelope<Space | null>>(`${space(key)}/members/${userId}`),
  setWorkflow: (key: string, workflow: WorkflowInput) => apiClient.put<ApiEnvelope<Space>>(`${space(key)}/workflow`, json(workflow)),
  setWorkTypes: (key: string, types: WorkTypeInput[]) => apiClient.put<ApiEnvelope<Space>>(`${space(key)}/work-types`, json({ types })),
  saveBoard: (key: string, id: number | null, board: BoardInput) =>
    id === null
      ? apiClient.post<ApiEnvelope<Space>>(`${space(key)}/boards`, json(board))
      : apiClient.put<ApiEnvelope<Space>>(`${space(key)}/boards/${id}`, json(board)),
  removeBoard: (key: string, id: number) => apiClient.delete<ApiEnvelope<Space>>(`${space(key)}/boards/${id}`),
  saveFilter: (key: string, filter: SavedFilterInput) => apiClient.post<ApiEnvelope<Space>>(`${space(key)}/filters`, json(filter)),
  removeFilter: (key: string, id: number) => apiClient.delete<ApiEnvelope<Space>>(`${space(key)}/filters/${id}`),

  people: (key: string, q: string, signal?: AbortSignal) => apiClient.get<ApiEnvelope<{ people: SpaceMember[] }>>(`${space(key)}/people`, { query: { q }, signal }),
  /** `atLeast`: the newest change that is already known here. An answer from a moment ago is then good enough. */
  cards: (key: string, boardId: number, filter: TicketFilter, signal?: AbortSignal, atLeast?: number) =>
    apiClient.post<ApiEnvelope<BoardView>>(`${space(key)}/boards/${boardId}/cards`, { ...json(filter), query: { at_least: atLeast }, signal }),
  backlog: (key: string, filter: TicketFilter, signal?: AbortSignal, atLeast?: number) =>
    apiClient.post<ApiEnvelope<Backlog>>(`${space(key)}/backlog`, { ...json(filter), query: { at_least: atLeast }, signal }),
  plan: (key: string, move: PlanMove) => apiClient.post<ApiEnvelope<{ cards: TicketCard[]; revision: number }>>(`${space(key)}/plan`, json(move)),

  saveSprint: (key: string, id: number | null, sprint: SprintInput) =>
    id === null ? apiClient.post<ApiEnvelope<Space>>(`${space(key)}/sprints`, json(sprint)) : apiClient.put<ApiEnvelope<Space>>(`${space(key)}/sprints/${id}`, json(sprint)),
  removeSprint: (key: string, id: number) => apiClient.delete<ApiEnvelope<Space>>(`${space(key)}/sprints/${id}`),
  startSprint: (key: string, id: number, start_date: string, end_date: string) => apiClient.post<ApiEnvelope<Space>>(`${space(key)}/sprints/${id}/start`, json({ start_date, end_date })),
  endSprint: (key: string, id: number, move_to: number | null) => apiClient.post<ApiEnvelope<Space>>(`${space(key)}/sprints/${id}/end`, json({ move_to })),
  sprintReport: (key: string, id: number, signal?: AbortSignal) => apiClient.get<ApiEnvelope<SprintReport>>(`${space(key)}/sprints/${id}/report`, { signal }),
  report: (key: string, signal?: AbortSignal) => apiClient.get<ApiEnvelope<SpaceReport>>(`${space(key)}/report`, { signal }),

  search: (key: string, filter: TicketFilter, page: number, signal?: AbortSignal, size = SPACE_LIST_SIZE) =>
    apiClient.post<ApiEnvelope<TicketPage>>(`${space(key)}/search`, { ...json(filter), query: { page, size }, signal }),

  ticket: (key: string, number: number) => apiClient.get<ApiEnvelope<Ticket>>(ticket(key, number)),
  createTicket: (key: string, input: TicketInput) => apiClient.post<ApiEnvelope<Ticket>>(`${space(key)}/tickets`, json(input)),
  updateTicket: (key: string, number: number, version: number, changes: TicketChanges) =>
    apiClient.patch<ApiEnvelope<Ticket>>(ticket(key, number), json({ version, ...changes })),
  moveTicket: (key: string, version: number, { number, ...move }: CardMove) =>
    apiClient.post<ApiEnvelope<BoardView>>(`${ticket(key, number)}/move`, json({ version, ...move })),
  watch: (key: string, number: number, on: boolean) =>
    on ? apiClient.put<ApiEnvelope<Ticket>>(`${ticket(key, number)}/watch`) : apiClient.delete<ApiEnvelope<Ticket>>(`${ticket(key, number)}/watch`),

  /** `teamOnly`: hidden from people of the client. */
  addComment: (key: string, number: number, body: string, teamOnly: boolean) => apiClient.post<ApiEnvelope<Ticket>>(`${ticket(key, number)}/comments`, json({ body, team_only: teamOnly })),
  editComment: (key: string, number: number, id: number, body: string, teamOnly: boolean) => apiClient.patch<ApiEnvelope<Ticket>>(`${ticket(key, number)}/comments/${id}`, json({ body, team_only: teamOnly })),
  removeComment: (key: string, number: number, id: number) => apiClient.delete<ApiEnvelope<Ticket>>(`${ticket(key, number)}/comments/${id}`),
  addFile: (key: string, number: number, file: File, teamOnly: boolean) => {
    const body = new FormData();
    body.append("file", file);
    body.append("team_only", String(teamOnly));
    return apiClient.post<ApiEnvelope<Ticket>>(`${ticket(key, number)}/files`, { body, timeoutMs: SPACE_FILE_TIMEOUT_MS });
  },
  removeFile: (key: string, number: number, id: number) => apiClient.delete<ApiEnvelope<Ticket>>(`${ticket(key, number)}/files/${id}`),
};
