import { endpoints } from "@/api/endpoints";
import { apiClient, type ApiEnvelope } from "@/api/httpClient";
import { SPACE_FILE_TIMEOUT_MS, SPACE_LIST_SIZE } from "@/constants/spaces";
import type {
  BoardInput,
  BoardView,
  CardMove,
  SavedFilterInput,
  Space,
  SpaceInput,
  SpaceList,
  SpaceRole,
  Ticket,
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
  update: (key: string, changes: Partial<Omit<SpaceInput, "project_id">>) => apiClient.patch<ApiEnvelope<Space>>(space(key), json(changes)),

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

  cards: (key: string, boardId: number, filter: TicketFilter, signal?: AbortSignal) =>
    apiClient.post<ApiEnvelope<BoardView>>(`${space(key)}/boards/${boardId}/cards`, { ...json(filter), signal }),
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

  addComment: (key: string, number: number, body: string) => apiClient.post<ApiEnvelope<Ticket>>(`${ticket(key, number)}/comments`, json({ body })),
  editComment: (key: string, number: number, id: number, body: string) => apiClient.patch<ApiEnvelope<Ticket>>(`${ticket(key, number)}/comments/${id}`, json({ body })),
  removeComment: (key: string, number: number, id: number) => apiClient.delete<ApiEnvelope<Ticket>>(`${ticket(key, number)}/comments/${id}`),
  addFile: (key: string, number: number, file: File) => {
    const body = new FormData();
    body.append("file", file);
    return apiClient.post<ApiEnvelope<Ticket>>(`${ticket(key, number)}/files`, { body, timeoutMs: SPACE_FILE_TIMEOUT_MS });
  },
  removeFile: (key: string, number: number, id: number) => apiClient.delete<ApiEnvelope<Ticket>>(`${ticket(key, number)}/files/${id}`),
};
